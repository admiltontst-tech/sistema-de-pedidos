"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { StaffRole } from "@/lib/types";

async function assertIsOwnerAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const role = (user?.user_metadata as { role?: string } | undefined)?.role;
  if (!user || role === "garcom") {
    throw new Error("Sem permissão para gerenciar acessos da equipe.");
  }
  return user;
}

export type StaffAccount = { id: string; email: string; role: StaffRole; created_at: string };

export async function listStaffAccounts(): Promise<StaffAccount[]> {
  const currentUser = await assertIsOwnerAdmin();
  const isDeveloper = (currentUser.user_metadata as { developer?: boolean } | undefined)?.developer === true;
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw new Error(error.message);
  return data.users
    .filter((u) => isDeveloper || !(u.user_metadata as { developer?: boolean } | undefined)?.developer)
    .map((u) => ({
      id: u.id,
      email: u.email ?? "",
      role: (u.user_metadata as { role?: string } | undefined)?.role === "garcom" ? "garcom" : "admin",
      created_at: u.created_at,
    }));
}

export async function createStaffAccount(email: string, password: string, role: StaffRole) {
  await assertIsOwnerAdmin();
  if (!email.trim() || password.length < 10) {
    throw new Error("E-mail válido e senha com pelo menos 10 caracteres.");
  }
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true,
    user_metadata: { role },
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/configuracoes");
}

export async function deleteStaffAccount(userId: string) {
  const currentUser = await assertIsOwnerAdmin();
  if (userId === currentUser.id) {
    throw new Error("Você não pode remover o próprio login enquanto está usando ele.");
  }
  const admin = createAdminClient();
  const { data: targetUser, error: targetError } = await admin.auth.admin.getUserById(userId);
  if (targetError) throw new Error(targetError.message);
  const isTargetDeveloper =
    (targetUser.user?.user_metadata as { developer?: boolean } | undefined)?.developer === true;
  if (isTargetDeveloper) {
    throw new Error("Esse login não pode ser removido.");
  }
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/configuracoes");
}
