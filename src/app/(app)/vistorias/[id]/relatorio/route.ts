import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateInspectionDocx } from "@/lib/docx-report";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const inspection = await prisma.inspection.findUnique({
    where: { id },
    include: { photos: true, client: true },
  });

  if (!inspection) {
    return NextResponse.json({ error: "Vistoria não encontrada" }, { status: 404 });
  }

  const buffer = await generateInspectionDocx(inspection);
  const fileName = `Relatorio_Vistoria_${inspection.nomeIgreja.replace(/[^a-zA-Z0-9]+/g, "_")}.docx`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
