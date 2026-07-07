import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const clientes = await prisma.client.findMany({
    where: q
      ? { nome: { contains: q, mode: "insensitive" } }
      : undefined,
    orderBy: { nome: "asc" },
    include: { _count: { select: { inspections: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-acl-navy">Igrejas</h1>
        <Link
          href="/clientes/novo"
          className="rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white hover:bg-acl-red-mid"
        >
          + Nova
        </Link>
      </div>

      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nome..."
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
        />
        <button className="rounded-lg border border-acl-navy px-4 py-2 text-sm font-semibold text-acl-navy">
          Buscar
        </button>
      </form>

      {clientes.length === 0 ? (
        <p className="text-sm text-zinc-500">Nenhuma igreja cadastrada ainda.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {clientes.map((c) => (
            <li key={c.id}>
              <Link
                href={`/clientes/${c.id}`}
                className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm hover:shadow-md"
              >
                <div>
                  <p className="font-semibold text-acl-navy">{c.nome}</p>
                  <p className="text-xs text-zinc-500">
                    {c.endereco}
                    {c.cidade ? ` — ${c.cidade}` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600">
                  {c._count.inspections} vistoria(s)
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
