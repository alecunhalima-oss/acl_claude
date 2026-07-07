"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export type ClientFormState = { error?: string };

function readClientData(formData: FormData) {
  return {
    nome: String(formData.get("nome") ?? "").trim(),
    endereco: String(formData.get("endereco") ?? "").trim(),
    bairro: String(formData.get("bairro") ?? "").trim() || null,
    cidade: String(formData.get("cidade") ?? "").trim() || null,
    telefone: String(formData.get("telefone") ?? "").trim() || null,
    email: String(formData.get("email") ?? "").trim() || null,
    cnpj: String(formData.get("cnpj") ?? "").trim() || null,
    responsavelLegal: String(formData.get("responsavelLegal") ?? "").trim() || null,
    avcbAnteriorNumero: String(formData.get("avcbAnteriorNumero") ?? "").trim() || null,
    projetoTecnicoNumero:
      String(formData.get("projetoTecnicoNumero") ?? "").trim() || null,
  };
}

export async function createClient(
  _prevState: ClientFormState,
  formData: FormData
): Promise<ClientFormState> {
  const data = readClientData(formData);

  if (!data.nome || !data.endereco) {
    return { error: "Nome e endereço são obrigatórios." };
  }

  const client = await prisma.client.create({ data });
  revalidatePath("/clientes");
  redirect(`/clientes/${client.id}`);
}

export async function updateClient(
  id: string,
  _prevState: ClientFormState,
  formData: FormData
): Promise<ClientFormState> {
  const data = readClientData(formData);

  if (!data.nome || !data.endereco) {
    return { error: "Nome e endereço são obrigatórios." };
  }

  await prisma.client.update({ where: { id }, data });
  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  redirect(`/clientes/${id}`);
}
