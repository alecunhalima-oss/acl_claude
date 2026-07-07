import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function ClienteDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const cliente = await prisma.client.findUnique({
    where: { id },
    include: {
      inspections: { orderBy: { dataVistoria: "desc" } },
    },
  });

  if (!cliente) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-acl-navy">{cliente.nome}</h1>
          <p className="text-sm text-zinc-500">
            {cliente.endereco}
            {cliente.bairro ? `, ${cliente.bairro}` : ""}
            {cliente.cidade ? ` — ${cliente.cidade}` : ""}
          </p>
        </div>
        <Link
          href={`/clientes/${cliente.id}/editar`}
          className="rounded-lg border border-acl-navy px-3 py-2 text-xs font-semibold text-acl-navy hover:bg-acl-navy hover:text-white"
        >
          Editar
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 text-sm shadow-sm sm:grid-cols-3">
        <Info label="Telefone" value={cliente.telefone} />
        <Info label="E-mail" value={cliente.email} />
        <Info label="CNPJ" value={cliente.cnpj} />
        <Info label="Responsável legal" value={cliente.responsavelLegal} />
        <Info label="AVCB anterior" value={cliente.avcbAnteriorNumero} />
        <Info label="Projeto técnico" value={cliente.projetoTecnicoNumero} />
      </div>

      <Link
        href={`/vistorias/novo?clienteId=${cliente.id}`}
        className="w-fit rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white hover:bg-acl-red-mid"
      >
        + Nova vistoria
      </Link>

      <div className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-acl-navy">
          Histórico de vistorias
        </h2>
        {cliente.inspections.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhuma vistoria registrada.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {cliente.inspections.map((v) => (
              <li key={v.id} className="py-2">
                <Link
                  href={`/vistorias/${v.id}`}
                  className="flex items-center justify-between text-sm"
                >
                  <span>{v.dataVistoria.toLocaleDateString("pt-BR")}</span>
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
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-zinc-400">
        {label}
      </p>
      <p className="text-zinc-700">{value || "—"}</p>
    </div>
  );
}
