"use server";

import QRCode from "qrcode";
import { buildPixPayload } from "@/lib/pix";

export async function generatePixCode(amountCents: number, orderId: string) {
  const payload = buildPixPayload({ amountCents, txid: orderId });
  const qrDataUrl = await QRCode.toDataURL(payload, { margin: 1, width: 280 });
  return { payload, qrDataUrl };
}
