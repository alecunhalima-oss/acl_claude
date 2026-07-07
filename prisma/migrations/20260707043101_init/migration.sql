-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'INSPETOR');

-- CreateEnum
CREATE TYPE "StatusVistoria" AS ENUM ('RASCUNHO', 'CONCLUIDA');

-- CreateEnum
CREATE TYPE "TipoAssento" AS ENUM ('CADEIRAS', 'BANCOS', 'MISTO');

-- CreateEnum
CREATE TYPE "TipoGlp" AS ENUM ('P13', 'P45', 'CENTRAL');

-- CreateEnum
CREATE TYPE "SecaoFoto" AS ENUM ('FACHADA', 'SALAO', 'EXTINTORES', 'ILUMINACAO', 'SAIDAS', 'QUADRO_ELETRICO', 'GLP', 'PENDENCIAS');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'INSPETOR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "bairro" TEXT,
    "cidade" TEXT,
    "telefone" TEXT,
    "email" TEXT,
    "cnpj" TEXT,
    "responsavelLegal" TEXT,
    "avcbAnteriorNumero" TEXT,
    "projetoTecnicoNumero" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inspection" (
    "id" TEXT NOT NULL,
    "status" "StatusVistoria" NOT NULL DEFAULT 'RASCUNHO',
    "clientId" TEXT NOT NULL,
    "inspetorId" TEXT,
    "dataVistoria" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nomeIgreja" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "responsavel" TEXT,
    "telefone" TEXT,
    "areaConstruidaM2" DOUBLE PRECISION,
    "numPavimentos" INTEGER,
    "alturaM" DOUBLE PRECISION,
    "avcbAnteriorNumero" TEXT,
    "projetoTecnicoNumero" TEXT,
    "tipoAssento" "TipoAssento" NOT NULL DEFAULT 'CADEIRAS',
    "numCadeiras" INTEGER,
    "pessoasExtras" JSONB,
    "bancos" JSONB,
    "populacaoCalculada" INTEGER,
    "alertaLotacao" BOOLEAN NOT NULL DEFAULT false,
    "saidaUnica" BOOLEAN,
    "larguraPortaCm" DOUBLE PRECISION,
    "portaAbreSentidoFuga" BOOLEAN,
    "possuiBarraAntipanico" BOOLEAN,
    "corredoresLivres" BOOLEAN,
    "extintorQuantidade" INTEGER,
    "extintorTipos" JSONB,
    "extintorProximoEntrada" BOOLEAN,
    "extintorDistanciaMaximaOk" BOOLEAN,
    "iluminacaoPossui" BOOLEAN,
    "iluminacaoFuncionando" BOOLEAN,
    "iluminacaoDistanciaLuminarias" DOUBLE PRECISION,
    "sinalizacaoSaida" BOOLEAN,
    "sinalizacaoExtintor" BOOLEAN,
    "sinalizacaoProibidoFumar" BOOLEAN,
    "sinalizacaoRiscoEletrico" BOOLEAN,
    "sinalizacaoLotacaoMaxima" BOOLEAN,
    "glpExisteCozinha" BOOLEAN,
    "glpQuantidadeBotijoes" INTEGER,
    "glpTipo" "TipoGlp",
    "glpCentralExterna" BOOLEAN,
    "glpPlacaInflamavel" BOOLEAN,
    "glpPlacaProibidoFumar" BOOLEAN,
    "eletricaQuadroIdentificado" BOOLEAN,
    "eletricaSemImprovisacoes" BOOLEAN,
    "eletricaSemFiosAparentes" BOOLEAN,
    "eletricaPlacaRiscoEletrico" BOOLEAN,
    "cmarMadeira" BOOLEAN,
    "cmarForroPvc" BOOLEAN,
    "cmarEspumaAcustica" BOOLEAN,
    "cmarCortinas" BOOLEAN,
    "cmarPaineisDecorativos" BOOLEAN,
    "docAvcbAnterior" BOOLEAN,
    "docProjeto" BOOLEAN,
    "docIptu" BOOLEAN,
    "docCnpj" BOOLEAN,
    "docResponsavelLegal" BOOLEAN,
    "observacoes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Inspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Photo" (
    "id" TEXT NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "secao" "SecaoFoto" NOT NULL,
    "filePath" TEXT NOT NULL,
    "legenda" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Photo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedReport" (
    "id" TEXT NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneratedReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Client_nome_idx" ON "Client"("nome");

-- CreateIndex
CREATE INDEX "Inspection_clientId_idx" ON "Inspection"("clientId");

-- CreateIndex
CREATE INDEX "Photo_inspectionId_idx" ON "Photo"("inspectionId");

-- CreateIndex
CREATE UNIQUE INDEX "GeneratedReport_inspectionId_key" ON "GeneratedReport"("inspectionId");

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_inspetorId_fkey" FOREIGN KEY ("inspetorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Photo" ADD CONSTRAINT "Photo_inspectionId_fkey" FOREIGN KEY ("inspectionId") REFERENCES "Inspection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedReport" ADD CONSTRAINT "GeneratedReport_inspectionId_fkey" FOREIGN KEY ("inspectionId") REFERENCES "Inspection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
