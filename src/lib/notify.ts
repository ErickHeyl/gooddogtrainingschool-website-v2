import type { Booking } from "./bookings";
import type { Inquiry } from "./inquiries";
import { CONTACT_TOPICS } from "./validation";
import { env } from "./env";
import { PRICE_PER_DOG, findClinic, findSlot, formatFull } from "../data/clinics";

const VENMO = "Lynne-Moore-16";
const PAYPAL = "gooddogtrainingschool@gmail.com";

/**
 * Clinics are held at private homes, so addresses never go in the code or the public site.
 * Set CLINIC_ADDRESSES as JSON on the server, e.g. {"2026-03-22": "123 Example Rd, Ramona"}.
 */
export function clinicAddress(date: string): string | undefined {
  try {
    const map = JSON.parse(env("CLINIC_ADDRESSES") ?? "{}") as Record<string, string>;
    return typeof map[date] === "string" && map[date].trim() ? map[date].trim() : undefined;
  } catch {
    return undefined;
  }
}

export function describeBooking(b: Booking) {
  return {
    when: `${formatFull(b.date)} at ${findSlot(b.time)?.label ?? b.time}`,
    location: findClinic(b.date)?.location ?? "",
    amount: b.numDogs * PRICE_PER_DOG,
  };
}

function customerEmail(b: Booking): { subject: string; text: string } {
  const d = describeBooking(b);
  const pay =
    b.paymentMethod === "venmo"
      ? `Pay $${d.amount} by Venmo to @${VENMO}:\nhttps://venmo.com/${VENMO}?txn=pay&amount=${d.amount}`
      : `Pay $${d.amount} by PayPal to ${PAYPAL}.`;
  return {
    subject: `Rattlesnake avoidance clinic: ${d.when}`,
    text: [
      `Hi ${b.ownerName},`,
      ``,
      `We've reserved your spot for rattlesnake avoidance training.`,
      ``,
      `Date and time: ${d.when}`,
      `Location: ${clinicAddress(b.date) ?? `${d.location} (we'll email you the exact address before the clinic)`}`,
      `Dog: ${b.dogName} (${b.numDogs} dog${b.numDogs > 1 ? "s" : ""})`,
      ``,
      pay,
      ``,
      `Your spot is confirmed once payment is received.`,
      ``,
      `Good Dog Training School`,
    ].join("\n"),
  };
}

function adminEmail(b: Booking): { subject: string; text: string } {
  const d = describeBooking(b);
  return {
    subject: `New registration: ${b.ownerName} / ${b.dogName}, ${d.when}`,
    text: [
      `${d.when}, ${d.location}`,
      `Owner: ${b.ownerName}`,
      `Dog: ${b.dogName} (${b.numDogs})`,
      `Email: ${b.email}`,
      `Phone: ${b.phone}`,
      `Payment: ${b.paymentMethod}, $${d.amount}`,
      b.notes ? `Notes: ${b.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

async function send(to: string, msg: { subject: string; text: string }, replyTo?: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env("NOTIFY_FROM"), to: [to], subject: msg.subject, text: msg.text, reply_to: replyTo }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

/**
 * Email the customer and the school. Never throws: a failed email must not lose a booking.
 * Returns whether the customer email was sent, so the page can tell them honestly.
 */
export async function sendBookingEmails(b: Booking): Promise<{ customerEmailSent: boolean }> {
  if (!env("RESEND_API_KEY") || !env("NOTIFY_FROM")) {
    console.info(`[notify] Email not configured; skipped confirmation for booking ${b.id}`);
    return { customerEmailSent: false };
  }
  const admin = env("ADMIN_NOTIFY_EMAIL");
  const [customer, adminResult] = await Promise.allSettled([
    send(b.email, customerEmail(b), admin),
    admin ? send(admin, adminEmail(b), b.email) : Promise.resolve(),
  ]);
  if (customer.status === "rejected") console.error(`[notify] customer email failed for ${b.id}:`, customer.reason);
  if (adminResult.status === "rejected") console.error(`[notify] admin email failed for ${b.id}:`, adminResult.reason);
  return { customerEmailSent: customer.status === "fulfilled" };
}

/**
 * Forward a contact-form inquiry to the school. Never throws; the inquiry is already saved.
 * Reply-To is the visitor, so the school can answer straight from their inbox.
 */
export async function sendInquiryEmail(q: Inquiry): Promise<{ sent: boolean }> {
  const to = env("ADMIN_NOTIFY_EMAIL");
  if (!env("RESEND_API_KEY") || !env("NOTIFY_FROM") || !to) {
    console.info(`[notify] Email not configured; inquiry ${q.id} saved for the admin page`);
    return { sent: false };
  }
  try {
    await send(
      to,
      {
        subject: `Website inquiry: ${CONTACT_TOPICS[q.topic]} from ${q.name}`,
        text: [
          `Name: ${q.name}`,
          `Email: ${q.email}`,
          q.phone ? `Phone: ${q.phone}` : "",
          `Topic: ${CONTACT_TOPICS[q.topic]}`,
          "",
          q.message,
          "",
          "Reply to this email to answer them directly.",
        ]
          .filter((l, i, a) => l !== "" || a[i - 1] !== "")
          .join("\n"),
      },
      q.email,
    );
    return { sent: true };
  } catch (err) {
    console.error(`[notify] inquiry email failed for ${q.id}:`, err);
    return { sent: false };
  }
}
