import { z } from "zod";
import { MAX_DOGS_PER_BOOKING } from "../data/clinics";

// Strip control characters (keeps tab and newlines) and trim.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const cleaned = (max: number, label: string) =>
  z
    .string({ required_error: `${label} is required` })
    .transform((s) => s.replace(CONTROL, "").trim())
    .pipe(z.string().min(1, `${label} is required`).max(max, `${label} must be ${max} characters or fewer`));

export const bookingSchema = z.object({
  ownerName: cleaned(100, "Your name"),
  dogName: cleaned(100, "Dog's name"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .max(254)
    .email("Enter a valid email address"),
  phone: z
    .string({ required_error: "Phone number is required" })
    .trim()
    .max(30, "Phone number is too long")
    .refine(
      (s) => /^[\d\s()+.\-x]+$/i.test(s) && (s.match(/\d/g)?.length ?? 0) >= 10,
      "Enter a phone number with area code",
    ),
  numDogs: z.coerce
    .number()
    .int()
    .min(1, "At least 1 dog")
    .max(MAX_DOGS_PER_BOOKING, `At most ${MAX_DOGS_PER_BOOKING} dogs per registration`),
  notes: z
    .string()
    .optional()
    .default("")
    .transform((s) => s.replace(CONTROL, "").trim())
    .pipe(z.string().max(1000, "Notes must be 1000 characters or fewer")),
  paymentMethod: z.enum(["venmo", "paypal"], { errorMap: () => ({ message: "Choose Venmo or PayPal" }) }),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a clinic date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time slot"),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export type FieldErrors = Partial<Record<keyof BookingInput, string>>;

export function parseBooking(body: unknown): { ok: true; data: BookingInput } | { ok: false; errors: FieldErrors } {
  const result = bookingSchema.safeParse(body);
  if (result.success) return { ok: true, data: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof BookingInput;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}

export const CONTACT_TOPICS = {
  "group-classes": "Group classes",
  "private-lessons": "Private lessons",
  rattlesnake: "Rattlesnake avoidance",
  other: "Something else",
} as const;
export type ContactTopic = keyof typeof CONTACT_TOPICS;

export const contactSchema = z.object({
  name: cleaned(100, "Your name"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .max(254)
    .email("Enter a valid email address"),
  phone: z
    .string()
    .optional()
    .default("")
    .transform((s) => s.trim())
    .refine(
      (s) => s === "" || (/^[\d\s()+.\-x]+$/i.test(s) && (s.match(/\d/g)?.length ?? 0) >= 10 && s.length <= 30),
      "Enter a phone number with area code, or leave it blank",
    ),
  topic: z.enum(Object.keys(CONTACT_TOPICS) as [ContactTopic, ...ContactTopic[]], {
    errorMap: () => ({ message: "Choose what you're asking about" }),
  }),
  message: z
    .string({ required_error: "Message is required" })
    .transform((s) => s.replace(CONTROL, "").trim())
    .pipe(z.string().min(10, "Tell us a little more (at least 10 characters)").max(3000, "Keep your message under 3000 characters")),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export function parseContact(body: unknown): { ok: true; data: ContactInput } | { ok: false; errors: ContactErrors } {
  const result = contactSchema.safeParse(body);
  if (result.success) return { ok: true, data: result.data };
  const errors: ContactErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ContactInput;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}
