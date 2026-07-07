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
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-acl-navy to-acl-navy-dark p-6 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-acl-red/20 blur-2xl" />
        <div className="relative">
          <h1 className="text-2xl font-bold tracking-tight">Início</h1>
          <p className="mt-1 text-sm text-white/70">
            Visão geral das igrejas e vistorias AVCB/CLCB.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/clientes/novo"
              className="rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-acl-red-mid"
            >
              + Nova igreja
            </Link>
            <Link
              href="/vistorias/novo"
              className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20"
            >
              Iniciar vistoria
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Igrejas cadastradas" value={totalClientes} accent="navy" />
        <StatCard label="Vistorias realizadas" value={totalVistorias} accent="green" />
        <StatCard label="Vistorias em rascunho" value={vistoriasRascunho} accent="amber" />
      </div>

      {/* Latest */}
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-acl-navy">Últimas vistorias</h2>
          <Link href="/vistorias" className="text-xs font-semibold text-acl-red">
            Ver todas
          </Link>
        </div>
        {ultimasVistorias.length === 0 ? (
          <p className="text-sm text-zinc-500">Nenhuma vistoria ainda.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-100">
            {ultimasVistorias.map((v) => (
              <li key={v.id} className="py-2.5">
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

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: "navy" | "green" | "amber";
}) {
  const bar =
    accent === "green"
      ? "bg-green-500"
      : accent === "amber"
      ? "bg-amber-500"
      : "bg-acl-navy";

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm">
      <span className={`absolute inset-y-0 left-0 w-1 ${bar}`} />
      <p className="text-3xl font-bold text-acl-navy">{value}</p>
      <p className="mt-1 text-xs text-zinc-500">{label}</p>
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
