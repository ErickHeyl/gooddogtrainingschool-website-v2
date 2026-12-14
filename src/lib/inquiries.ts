import type { Db, Queryable } from "./db";
import { recordAudit } from "./bookings";
import type { ContactInput, ContactTopic } from "./validation";

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: ContactTopic;
  message: string;
  handled: boolean;
  createdAt: string;
}

interface Row {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: ContactTopic;
  message: string;
  handled: boolean;
  created_at: Date | string;
}

const toInquiry = (r: Row): Inquiry => ({
  id: r.id,
  name: r.name,
  email: r.email,
  phone: r.phone,
  topic: r.topic,
  message: r.message,
  handled: r.handled,
  createdAt: new Date(r.created_at).toISOString(),
});

/** Saved before any email is attempted, so an email outage never loses an inquiry. */
export async function createInquiry(db: Queryable, input: ContactInput): Promise<Inquiry> {
  const { rows } = await db.query<Row>(
    `INSERT INTO inquiries (id, name, email, phone, topic, message)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [crypto.randomUUID(), input.name, input.email, input.phone, input.topic, input.message],
  );
  return toInquiry(rows[0]);
}

export async function listInquiries(db: Queryable, limit = 50): Promise<Inquiry[]> {
  const { rows } = await db.query<Row>(`SELECT * FROM inquiries ORDER BY created_at DESC LIMIT $1`, [limit]);
  return rows.map(toInquiry);
}

export async function setInquiryHandled(db: Db, id: string, handled: boolean, actor: string): Promise<Inquiry | undefined> {
  return db.transaction(async (tx) => {
    const { rows } = await tx.query<Row>(`UPDATE inquiries SET handled = $2 WHERE id = $1 RETURNING *`, [id, handled]);
    if (!rows[0]) return undefined;
    await recordAudit(tx, actor, handled ? "inquiry.handled" : "inquiry.reopened", { inquiryId: id, name: rows[0].name });
    return toInquiry(rows[0]);
  });
}
