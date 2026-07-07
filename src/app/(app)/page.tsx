import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const [totalClientes, totalVistorias, vistoriasRascunho, ultimasVistorias] =
    await Promise.all([
      prisma.client.count(),
      prisma.inspection.count(),
      prisma.inspection.count({ where: { status: "RASCUNHO" } }),
      prisma.inspection.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: { client: true },
      }),
    ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-acl-navy">Início</h1>
        <p className="text-sm text-zinc-500">
          Visão geral das igrejas e vistorias AVCB/CLCB.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Igrejas cadastradas" value={totalClientes} />
        <StatCard label="Vistorias realizadas" value={totalVistorias} />
        <StatCard label="Vistorias em rascunho" value={vistoriasRascunho} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/clientes/novo"
          className="rounded-lg bg-acl-red px-4 py-2 text-center text-sm font-semibold text-white hover:bg-acl-red-mid"
        >
          + Nova igreja
        </Link>
        <Link
          href="/clientes"
          className="rounded-lg border border-acl-navy px-4 py-2 text-center text-sm font-semibold text-acl-navy hover:bg-acl-navy hover:text-white"
        >
          Iniciar vistoria
        </Link>
      </div>

      <div className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-acl-navy">
          Últimas vistorias
        </h2>
        {ultimasVistorias.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhuma vistoria ainda.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {ultimasVistorias.map((v) => (
              <li key={v.id} className="py-2">
                <Link
                  href={`/vistorias/${v.id}`}
                  className="flex items-center justify-between text-sm"
                >
                  <span>
                    <span className="font-medium text-acl-navy">
                      {v.client.nome}
                    </span>{" "}
                    <span className="text-zinc-400">
                      — {v.dataVistoria.toLocaleDateString("pt-BR")}
                    </span>
                  </span>
                  <StatusBadge status={v.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-2xl font-bold text-acl-navy">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isConcluida = status === "CONCLUIDA";
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        isConcluida
          ? "bg-green-100 text-green-700"
          : "bg-amber-100 text-amber-700"
      }`}
    >
      {isConcluida ? "Concluída" : "Rascunho"}
    </span>
  );
}
