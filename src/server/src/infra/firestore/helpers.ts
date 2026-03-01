import type { DocumentSnapshot, Timestamp } from "firebase-admin/firestore";

export function docToObject<T extends Record<string, unknown>>(
  doc: DocumentSnapshot | (Record<string, unknown> & { id: string })
): T & { id: string } {
  const data = doc && "data" in doc ? (doc as DocumentSnapshot).data() : (doc as Record<string, unknown>);
  if (!data) return {} as T & { id: string };
  const id = doc && "id" in doc ? (doc as DocumentSnapshot).id : (data as Record<string, unknown>).id as string;
  const out: Record<string, unknown> = { ...data, id };
  for (const key of Object.keys(out)) {
    const v = out[key];
    if (v && typeof (v as Timestamp).toDate === "function") {
      out[key] = (v as Timestamp).toDate();
    }
  }
  return out as T & { id: string };
}

export function sanitizeForFirestore(obj: Record<string, unknown>): Record<string, unknown> {
  const { Timestamp } = require("firebase-admin/firestore");
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === "id") continue;
    if (v === undefined) continue;
    if (v instanceof Date) out[k] = Timestamp.fromDate(v);
    else if (v && typeof v === "object" && !Array.isArray(v) && typeof (v as Timestamp).toDate !== "function")
      out[k] = sanitizeForFirestore(v as Record<string, unknown>);
    else out[k] = v;
  }
  return out;
}
