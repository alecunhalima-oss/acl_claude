"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export type SetupState = { error?: string };

export async function createFirstAdmin(
  token: string,
  _prevState: SetupState,
  formData: FormData
): Promise<SetupState> {
  const expectedToken = process.env.SETUP_TOKEN;
  if (!expectedToken || token !== expectedToken) {
    return { error: "Token de configuração inválido." };
  }

  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    return { error: "A configuração inicial já foi concluída." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || password.length < 8) {
    return { error: "Preencha nome, e-mail e uma senha com no mínimo 8 caracteres." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: { name, email, passwordHash, role: "ADMIN" },
  });

  redirect("/login");
}
