"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUserPhoto, deletePhotoFile } from "@/lib/storage";

async function currentUserId(): Promise<string> {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) throw new Error("Não autenticado.");
  return id;
}

export type ProfileState = { error?: string; ok?: boolean };

export async function updateProfile(
  _prevState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const id = await currentUserId();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const telefone = String(formData.get("telefone") ?? "").trim() || null;
  const cargo = String(formData.get("cargo") ?? "").trim() || null;

  if (!name) return { error: "O nome é obrigatório." };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Informe um e-mail válido." };
  }

  const taken = await prisma.user.findFirst({
    where: { email, NOT: { id } },
    select: { id: true },
  });
  if (taken) return { error: "Este e-mail já está em uso por outro usuário." };

  await prisma.user.update({
    where: { id },
    data: { name, email, telefone, cargo },
  });

  revalidatePath("/perfil");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateProfilePhoto(
  _prevState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  try {
    const id = await currentUserId();
    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) return {};

    if (!file.type.startsWith("image/")) {
      return { error: "Selecione um arquivo de imagem." };
    }

    const user = await prisma.user.findUnique({ where: { id } });
    const newPath = await saveUserPhoto(id, file);

    await prisma.user.update({ where: { id }, data: { photoPath: newPath } });

    if (user?.photoPath) await deletePhotoFile(user.photoPath);

    revalidatePath("/perfil");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return {
      error:
        e instanceof Error && e.message.includes("BLOB_READ_WRITE_TOKEN")
          ? "Não foi possível enviar a foto: armazenamento de imagens não configurado no servidor."
          : "Não foi possível enviar a foto. Tente novamente.",
    };
  }
}

export async function removeProfilePhoto(): Promise<void> {
  const id = await currentUserId();
  const user = await prisma.user.findUnique({ where: { id } });

  await prisma.user.update({ where: { id }, data: { photoPath: null } });
  if (user?.photoPath) await deletePhotoFile(user.photoPath);

  revalidatePath("/perfil");
  revalidatePath("/", "layout");
}

export type PasswordState = { error?: string; ok?: boolean };

export async function changePassword(
  _prevState: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  const id = await currentUserId();

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 8)
    return { error: "A nova senha deve ter no mínimo 8 caracteres." };
  if (next !== confirm) return { error: "A confirmação não confere." };

  const user = await prisma.user.findUniqueOrThrow({ where: { id } });
  const valid = await bcrypt.compare(current, user.passwordHash);
  if (!valid) return { error: "Senha atual incorreta." };

  const passwordHash = await bcrypt.hash(next, 10);
  await prisma.user.update({ where: { id }, data: { passwordHash } });

  return { ok: true };
}
