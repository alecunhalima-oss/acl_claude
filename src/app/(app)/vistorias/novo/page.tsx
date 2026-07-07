import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createInspectionDraft } from "../actions";

export default async function NovaVistoriaPage({
  searchParams,
}: {
  searchParams: Promise<{ clienteId?: string }>;
}) {
  const { clienteId } = await searchParams;

  if (clienteId) {
    await createInspectionDraft(clienteId);
    return null;
  }

  const clientes = await prisma.client.findMany({ orderBy: { nome: "asc" } });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-acl-navy">Nova vistoria</h1>
      <p className="text-sm text-zinc-500">
        Selecione a igreja para iniciar a vistoria:
      </p>

      {clientes.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Nenhuma igreja cadastrada.{" "}
          <Link href="/clientes/novo" className="font-semibold text-acl-red">
            Cadastre uma agora
          </Link>
          .
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {clientes.map((c) => (
            <li key={c.id}>
              <Link
                href={`/vistorias/novo?clienteId=${c.id}`}
                className="block rounded-xl bg-white p-4 shadow-sm hover:shadow-md"
              >
                <p className="font-semibold text-acl-navy">{c.nome}</p>
                <p className="text-xs text-zinc-500">{c.endereco}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
