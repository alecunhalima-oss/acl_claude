import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateClient } from "../../actions";
import { ClientForm } from "../../client-form";

export default async function EditarIgrejaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cliente = await prisma.client.findUnique({ where: { id } });
  if (!cliente) notFound();

  const boundAction = updateClient.bind(null, id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-acl-navy">Editar igreja</h1>
      <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <ClientForm action={boundAction} initial={cliente} />
      </div>
    </div>
  );
}
