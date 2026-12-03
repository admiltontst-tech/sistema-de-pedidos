"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function openCashRegister(openingAmountCents: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase.from("cash_registers").insert({
    opening_amount_cents: openingAmountCents,
    opened_by: user?.id ?? null,
  });
  if (error) {
    if (error.code === "23505") throw new Error("Já existe um caixa aberto.");
    throw new Error(error.message);
  }
  revalidatePath("/admin/caixa");
}

export async function closeCashRegister(cashRegisterId: string, closingAmountCents: number | null) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("cash_registers")
    .update({
      closed_at: new Date().toISOString(),
      closed_by: user?.id ?? null,
      closing_amount_cents: closingAmountCents,
    })
    .eq("id", cashRegisterId)
    .is("closed_at", null);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/caixa");
}
