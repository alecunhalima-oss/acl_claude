import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deleteClient } from "../actions";
import { DeleteButton } from "@/components/delete-button";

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

  const deleteThisClient = deleteClient.bind(null, cliente.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/clientes" className="text-xs text-zinc-400 hover:underline">
          ← Igrejas
        </Link>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-acl-navy">{cliente.nome}</h1>
            <p className="text-sm text-zinc-500">
              {cliente.endereco}
              {cliente.bairro ? `, ${cliente.bairro}` : ""}
              {cliente.cidade ? ` — ${cliente.cidade}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/clientes/${cliente.id}/editar`}
              className="rounded-lg border border-acl-navy px-3 py-2 text-xs font-semibold text-acl-navy hover:bg-acl-navy hover:text-white"
            >
              Editar
            </Link>
            <DeleteButton
              action={deleteThisClient}
              label="Excluir igreja"
              confirmText="Excluir a igreja e TODAS as suas vistorias?"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white p-5 text-sm shadow-sm sm:grid-cols-3">
        <Info label="Telefone" value={cliente.telefone} />
        <Info label="E-mail" value={cliente.email} />
        <Info label="CNPJ" value={cliente.cnpj} />
        <Info label="Responsável legal" value={cliente.responsavelLegal} />
        <Info label="AVCB anterior" value={cliente.avcbAnteriorNumero} />
        <Info label="Projeto técnico" value={cliente.projetoTecnicoNumero} />
        <Info
          label="Área construída"
          value={
            cliente.areaConstruidaM2 != null
              ? `${cliente.areaConstruidaM2} m²`
              : null
          }
        />
      </div>

      {cliente.observacoes && (
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="mb-1 text-[11px] uppercase tracking-wide text-zinc-400">
            Observações
          </p>
          <p className="whitespace-pre-line text-sm text-zinc-700">
            {cliente.observacoes}
          </p>
        </div>
      )}

      <Link
        href={`/vistorias/novo?clienteId=${cliente.id}`}
        className="w-fit rounded-lg bg-acl-red px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-acl-red-mid"
      >
        + Nova vistoria
      </Link>

      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-acl-navy">
          Histórico de vistorias
        </h2>
        {cliente.inspections.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhuma vistoria registrada.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {cliente.inspections.map((v) => (
              <li key={v.id} className="py-2.5">
                <Link
                  href={`/vistorias/${v.id}`}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-zinc-700">
                    {v.dataVistoria.toLocaleDateString("pt-BR")}
                    {v.populacaoCalculada != null
                      ? ` · ${v.populacaoCalculada} pessoas`
                      : ""}
                  </span>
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
