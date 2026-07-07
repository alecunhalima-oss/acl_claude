"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { savePhoto, deletePhotoFile } from "@/lib/storage";
import { calcularPopulacao } from "@/lib/population";
import type { Banco, PessoaExtra } from "@/lib/population";
import { auth } from "@/lib/auth";
import type { SecaoFoto } from "@prisma/client";

export async function createInspectionDraft(clienteId: string) {
  const cliente = await prisma.client.findUniqueOrThrow({
    where: { id: clienteId },
  });
  const session = await auth();

  const inspection = await prisma.inspection.create({
    data: {
      clientId: cliente.id,
      inspetorId: session?.user ? (session.user as { id?: string }).id : null,
      nomeIgreja: cliente.nome,
      endereco: cliente.endereco,
      responsavel: cliente.responsavelLegal,
      telefone: cliente.telefone,
      avcbAnteriorNumero: cliente.avcbAnteriorNumero,
      projetoTecnicoNumero: cliente.projetoTecnicoNumero,
    },
  });

  redirect(`/vistorias/${inspection.id}`);
}

function bool(formData: FormData, name: string): boolean {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

function numOrNull(formData: FormData, name: string): number | null {
  const v = formData.get(name);
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

function strOrNull(formData: FormData, name: string): string | null {
  const v = formData.get(name);
  if (v === null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

function jsonOrNull<T>(formData: FormData, name: string): T | null {
  const v = formData.get(name);
  if (v === null || v === "") return null;
  try {
    return JSON.parse(String(v)) as T;
  } catch {
    return null;
  }
}

async function applyInspectionData(
  id: string,
  finalize: boolean,
  formData: FormData
) {
  const tipoAssento =
    (formData.get("tipoAssento") as "CADEIRAS" | "BANCOS" | "MISTO" | null) ??
    "CADEIRAS";
  const numCadeiras = numOrNull(formData, "numCadeiras");
  const pessoasExtras = jsonOrNull<PessoaExtra[]>(formData, "pessoasExtrasJson");
  const bancos = jsonOrNull<Banco[]>(formData, "bancosJson");

  const populacaoCalculada = calcularPopulacao({
    tipoAssento,
    numCadeiras,
    pessoasExtras,
    bancos,
  });

  const glpTipoRaw = formData.get("glpTipo");
  const extintorTipos = formData.getAll("extintorTipo").map(String);

  await prisma.inspection.update({
    where: { id },
    data: {
      status: finalize ? "CONCLUIDA" : "RASCUNHO",

      nomeIgreja: strOrNull(formData, "nomeIgreja") ?? "",
      endereco: strOrNull(formData, "endereco") ?? "",
      responsavel: strOrNull(formData, "responsavel"),
      telefone: strOrNull(formData, "telefone"),
      areaConstruidaM2: numOrNull(formData, "areaConstruidaM2"),
      numPavimentos: numOrNull(formData, "numPavimentos"),
      alturaM: numOrNull(formData, "alturaM"),
      avcbAnteriorNumero: strOrNull(formData, "avcbAnteriorNumero"),
      projetoTecnicoNumero: strOrNull(formData, "projetoTecnicoNumero"),

      tipoAssento,
      numCadeiras,
      pessoasExtras: pessoasExtras ?? undefined,
      bancos: bancos ?? undefined,
      populacaoCalculada,
      alertaLotacao: populacaoCalculada > 250,

      saidaUnica: bool(formData, "saidaUnica"),
      larguraPortaCm: numOrNull(formData, "larguraPortaCm"),
      portaAbreSentidoFuga: bool(formData, "portaAbreSentidoFuga"),
      possuiBarraAntipanico: bool(formData, "possuiBarraAntipanico"),
      corredoresLivres: bool(formData, "corredoresLivres"),

      extintorQuantidade: numOrNull(formData, "extintorQuantidade"),
      extintorTipos,
      extintorProximoEntrada: bool(formData, "extintorProximoEntrada"),
      extintorDistanciaMaximaOk: bool(formData, "extintorDistanciaMaximaOk"),

      iluminacaoPossui: bool(formData, "iluminacaoPossui"),
      iluminacaoFuncionando: bool(formData, "iluminacaoFuncionando"),
      iluminacaoDistanciaLuminarias: numOrNull(
        formData,
        "iluminacaoDistanciaLuminarias"
      ),

      sinalizacaoSaida: bool(formData, "sinalizacaoSaida"),
      sinalizacaoExtintor: bool(formData, "sinalizacaoExtintor"),
      sinalizacaoProibidoFumar: bool(formData, "sinalizacaoProibidoFumar"),
      sinalizacaoRiscoEletrico: bool(formData, "sinalizacaoRiscoEletrico"),
      sinalizacaoLotacaoMaxima: bool(formData, "sinalizacaoLotacaoMaxima"),

      glpExisteCozinha: bool(formData, "glpExisteCozinha"),
      glpQuantidadeBotijoes: numOrNull(formData, "glpQuantidadeBotijoes"),
      glpTipo: glpTipoRaw ? (glpTipoRaw as "P13" | "P45" | "CENTRAL") : null,
      glpCentralExterna: bool(formData, "glpCentralExterna"),
      glpPlacaInflamavel: bool(formData, "glpPlacaInflamavel"),
      glpPlacaProibidoFumar: bool(formData, "glpPlacaProibidoFumar"),

      eletricaQuadroIdentificado: bool(formData, "eletricaQuadroIdentificado"),
      eletricaSemImprovisacoes: bool(formData, "eletricaSemImprovisacoes"),
      eletricaSemFiosAparentes: bool(formData, "eletricaSemFiosAparentes"),
      eletricaPlacaRiscoEletrico: bool(formData, "eletricaPlacaRiscoEletrico"),

      cmarMadeira: bool(formData, "cmarMadeira"),
      cmarForroPvc: bool(formData, "cmarForroPvc"),
      cmarEspumaAcustica: bool(formData, "cmarEspumaAcustica"),
      cmarCortinas: bool(formData, "cmarCortinas"),
      cmarPaineisDecorativos: bool(formData, "cmarPaineisDecorativos"),

      docAvcbAnterior: bool(formData, "docAvcbAnterior"),
      docProjeto: bool(formData, "docProjeto"),
      docIptu: bool(formData, "docIptu"),
      docCnpj: bool(formData, "docCnpj"),
      docResponsavelLegal: bool(formData, "docResponsavelLegal"),

      observacoes: strOrNull(formData, "observacoes"),
    },
  });

  revalidatePath(`/vistorias/${id}`);
  revalidatePath("/vistorias");
}

export async function saveDraftInspection(id: string, formData: FormData) {
  await applyInspectionData(id, false, formData);
  redirect(`/vistorias/${id}`);
}

export async function finalizeInspectionAction(id: string, formData: FormData) {
  await applyInspectionData(id, true, formData);
  redirect(`/vistorias/${id}`);
}

export async function uploadInspectionPhoto(
  inspectionId: string,
  secao: SecaoFoto,
  formData: FormData
) {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return;

  const filePath = await savePhoto(inspectionId, file);

  await prisma.photo.create({
    data: { inspectionId, secao, filePath },
  });

  revalidatePath(`/vistorias/${inspectionId}`);
}

export async function deleteInspectionPhoto(photoId: string, inspectionId: string) {
  const photo = await prisma.photo.delete({ where: { id: photoId } });
  await deletePhotoFile(photo.filePath);
  revalidatePath(`/vistorias/${inspectionId}`);
}

export async function deleteInspection(id: string) {
  const inspection = await prisma.inspection.findUnique({
    where: { id },
    include: { photos: { select: { filePath: true } } },
  });
  if (!inspection) redirect("/vistorias");

  const clientId = inspection.clientId;
  await prisma.inspection.delete({ where: { id } });
  await Promise.all(inspection.photos.map((p) => deletePhotoFile(p.filePath)));

  revalidatePath("/vistorias");
  revalidatePath(`/clientes/${clientId}`);
  redirect(`/clientes/${clientId}`);
}
