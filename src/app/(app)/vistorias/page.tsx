import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function VistoriasPage() {
  const vistorias = await prisma.inspection.findMany({
    orderBy: { updatedAt: "desc" },
    include: { client: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-acl-navy">Vistorias</h1>
        <Link
          href="/vistorias/novo"
          className="rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white hover:bg-acl-red-mid"
        >
          + Nova
        </Link>
      </div>

      {vistorias.length === 0 ? (
        <p className="text-sm text-zinc-500">Nenhuma vistoria registrada.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {vistorias.map((v) => (
            <li key={v.id}>
              <Link
                href={`/vistorias/${v.id}`}
                className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm hover:shadow-md"
              >
                <div>
                  <p className="font-semibold text-acl-navy">
                    {v.client.nome}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {v.dataVistoria.toLocaleDateString("pt-BR")}
                    {v.populacaoCalculada != null
                      ? ` — ${v.populacaoCalculada} pessoas`
                      : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    v.status === "CONCLUIDA"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {v.status === "CONCLUIDA" ? "Concluída" : "Rascunho"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
