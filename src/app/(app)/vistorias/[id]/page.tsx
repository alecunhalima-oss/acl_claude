import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { InspectionForm } from "./inspection-form";

export default async function VistoriaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const inspection = await prisma.inspection.findUnique({
    where: { id },
    include: { photos: true, client: true },
  });

  if (!inspection) notFound();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-zinc-400">
            <Link href={`/clientes/${inspection.clientId}`} className="hover:underline">
              {inspection.client.nome}
            </Link>
          </p>
          <h1 className="text-2xl font-bold text-acl-navy">
            Vistoria — {inspection.dataVistoria.toLocaleDateString("pt-BR")}
          </h1>
        </div>
        <a
          href={`/vistorias/${inspection.id}/relatorio`}
          className="rounded-lg border border-acl-navy px-3 py-2 text-xs font-semibold text-acl-navy hover:bg-acl-navy hover:text-white"
        >
          Baixar relatório (.docx)
        </a>
      </div>

      <InspectionForm inspection={inspection} photos={inspection.photos} />
    </div>
  );
}
