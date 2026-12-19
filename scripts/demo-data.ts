/**
 * Sample bookings shared by the local demo (`npm run demo`) and the hosted demo
 * database (`npm run demo:seed-hosted`). All emails use example.com.
 */
import { createBooking, setPaymentReceived } from "../src/lib/bookings";
import type { Db } from "../src/lib/db";
import type { BookingInput } from "../src/lib/validation";

export const sample: Array<Partial<BookingInput> & { paid?: boolean }> = [
  { ownerName: "Sample: Maria Lopez", dogName: "Rocco", numDogs: 2, time: "08:00", paymentMethod: "venmo", paid: true },
  { ownerName: "Sample: Dan Whitaker", dogName: "Juniper", numDogs: 3, time: "08:00", paymentMethod: "paypal" },
  { ownerName: "Sample: Priya Shah", dogName: "Biscuit", numDogs: 1, time: "09:00", paymentMethod: "venmo", paid: true },
  { ownerName: "Sample: Tom Becker", dogName: "Koda", numDogs: 1, time: "10:30", paymentMethod: "venmo", notes: "Koda is reactive to other dogs, please give us space." },
  {
    ownerName: "Security test",
    dogName: "Script",
    numDogs: 1,
    time: "11:00",
    paymentMethod: "paypal",
    notes: '<img src=x onerror="alert(\'XSS\')"> This should appear as plain text in the admin page.',
  },
  { ownerName: "Sample: Alex Kim", dogName: "Pepper", numDogs: 2, time: "08:30", paymentMethod: "venmo", date: "2026-04-19", paid: true },
];

/** Adds the sample bookings to an already-migrated database. */
export async function seedSample(db: Db): Promise<void> {
  for (const [i, s] of sample.entries()) {
    const { paid, ...rest } = s;
    const b = await createBooking(
      db,
      {
        ownerName: "Sample",
        dogName: "Dog",
        email: `sample${i + 1}@example.com`,
        phone: "858-555-01" + String(10 + i),
        numDogs: 1,
        notes: "",
        paymentMethod: "venmo",
        date: "2026-03-22",
        time: "08:00",
        ...rest,
      },
      { allowPast: true },
    );
    if (paid) await setPaymentReceived(db, b.id, true, "admin");
  }
}
