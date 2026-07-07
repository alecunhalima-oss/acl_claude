"use client";

import type { Inspection, Photo, SecaoFoto } from "@prisma/client";
import { PopulacaoField } from "./populacao-field";
import { PhotoSlot } from "./photo-slot";
import { saveDraftInspection, finalizeInspectionAction } from "../actions";
import type { Banco, PessoaExtra } from "@/lib/population";

const PHOTO_SECTIONS: { secao: SecaoFoto; label: string }[] = [
  { secao: "FACHADA", label: "Foto da fachada" },
  { secao: "SALAO", label: "Foto do salão" },
  { secao: "EXTINTORES", label: "Foto dos extintores" },
  { secao: "ILUMINACAO", label: "Foto da iluminação" },
  { secao: "SAIDAS", label: "Foto das saídas" },
  { secao: "QUADRO_ELETRICO", label: "Foto do quadro elétrico" },
  { secao: "GLP", label: "Foto do GLP" },
  { secao: "PENDENCIAS", label: "Foto de pendências" },
];

export function InspectionForm({
  inspection,
  photos,
}: {
  inspection: Inspection;
  photos: Photo[];
}) {
  const isConcluida = inspection.status === "CONCLUIDA";
  const saveAction = saveDraftInspection.bind(null, inspection.id);
  const finalizeAction = finalizeInspectionAction.bind(null, inspection.id);

  return (
    <div className="flex flex-col gap-4 pb-24">
      <form action={saveAction} id="inspection-main-form" className="flex flex-col gap-4">
      {isConcluida && (
        <div className="rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
          Vistoria concluída. Você ainda pode editar e salvar novamente.
        </div>
      )}

      <Section title="1. Dados da edificação" defaultOpen>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nome da igreja" name="nomeIgreja" defaultValue={inspection.nomeIgreja} required />
          <Field label="Endereço" name="endereco" defaultValue={inspection.endereco} required />
          <Field label="Responsável" name="responsavel" defaultValue={inspection.responsavel ?? ""} />
          <Field label="Telefone" name="telefone" defaultValue={inspection.telefone ?? ""} />
          <Field label="Área construída (m²)" name="areaConstruidaM2" type="number" step="0.01" defaultValue={inspection.areaConstruidaM2 ?? ""} />
          <Field label="Número de pavimentos" name="numPavimentos" type="number" defaultValue={inspection.numPavimentos ?? ""} />
          <Field label="Altura aproximada (m)" name="alturaM" type="number" step="0.01" defaultValue={inspection.alturaM ?? ""} />
          <Field label="Nº do AVCB anterior" name="avcbAnteriorNumero" defaultValue={inspection.avcbAnteriorNumero ?? ""} />
          <Field label="Nº do projeto técnico" name="projetoTecnicoNumero" defaultValue={inspection.projetoTecnicoNumero ?? ""} />
        </div>
      </Section>

      <Section title="2. Cálculo da população">
        <PopulacaoField
          initialTipoAssento={inspection.tipoAssento}
          initialNumCadeiras={inspection.numCadeiras}
          initialPessoasExtras={(inspection.pessoasExtras as PessoaExtra[] | null) ?? []}
          initialBancos={(inspection.bancos as Banco[] | null) ?? []}
        />
      </Section>

      <Section title="3. Saídas de emergência">
        <div className="flex flex-col gap-3">
          <Radio label="Existe apenas uma saída?" name="saidaUnica" defaultChecked={!!inspection.saidaUnica} />
          <Field label="Largura da porta principal (cm) — mínimo 80 cm" name="larguraPortaCm" type="number" defaultValue={inspection.larguraPortaCm ?? ""} />
          <Check label="A porta abre no sentido da fuga?" name="portaAbreSentidoFuga" defaultChecked={!!inspection.portaAbreSentidoFuga} />
          <Check label="Possui barra antipânico? (obrigatória acima de 100 pessoas)" name="possuiBarraAntipanico" defaultChecked={!!inspection.possuiBarraAntipanico} />
          <Check label="Corredores livres, sem materiais armazenados" name="corredoresLivres" defaultChecked={!!inspection.corredoresLivres} />
        </div>
      </Section>

      <Section title="4. Extintores">
        <div className="flex flex-col gap-3">
          <Field label="Quantidade" name="extintorQuantidade" type="number" defaultValue={inspection.extintorQuantidade ?? ""} />
          <div>
            <p className="mb-1 text-sm font-medium text-zinc-700">Tipos encontrados</p>
            <div className="flex flex-wrap gap-3 text-sm">
              {["Água", "ABC", "CO2", "PQS"].map((tipo) => (
                <label key={tipo} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="extintorTipo"
                    value={tipo}
                    defaultChecked={(inspection.extintorTipos as string[] | null)?.includes(tipo)}
                  />
                  {tipo}
                </label>
              ))}
            </div>
          </div>
          <Check label="Existe extintor próximo à entrada principal (até 5 m)" name="extintorProximoEntrada" defaultChecked={!!inspection.extintorProximoEntrada} />
          <Check label="Distância máxima de caminhamento (25 m) respeitada" name="extintorDistanciaMaximaOk" defaultChecked={!!inspection.extintorDistanciaMaximaOk} />
        </div>
      </Section>

      <Section title="5. Iluminação de emergência">
        <div className="flex flex-col gap-3">
          <Check label="A igreja possui iluminação de emergência?" name="iluminacaoPossui" defaultChecked={!!inspection.iluminacaoPossui} />
          <Check label="Teste realizado: funcionando" name="iluminacaoFuncionando" defaultChecked={!!inspection.iluminacaoFuncionando} />
          <Field label="Distância entre luminárias (m) — máximo 15 m" name="iluminacaoDistanciaLuminarias" type="number" step="0.1" defaultValue={inspection.iluminacaoDistanciaLuminarias ?? ""} />
        </div>
      </Section>

      <Section title="6. Sinalização">
        <div className="flex flex-col gap-2">
          <Check label="Placa de saída" name="sinalizacaoSaida" defaultChecked={!!inspection.sinalizacaoSaida} />
          <Check label="Placa no extintor" name="sinalizacaoExtintor" defaultChecked={!!inspection.sinalizacaoExtintor} />
          <Check label="Proibido fumar" name="sinalizacaoProibidoFumar" defaultChecked={!!inspection.sinalizacaoProibidoFumar} />
          <Check label="Risco elétrico" name="sinalizacaoRiscoEletrico" defaultChecked={!!inspection.sinalizacaoRiscoEletrico} />
          <Check label="Lotação máxima" name="sinalizacaoLotacaoMaxima" defaultChecked={!!inspection.sinalizacaoLotacaoMaxima} />
        </div>
      </Section>

      <Section title="7. GLP (gás)">
        <div className="flex flex-col gap-3">
          <Check label="Existe cozinha?" name="glpExisteCozinha" defaultChecked={!!inspection.glpExisteCozinha} />
          <Field label="Quantidade de botijões" name="glpQuantidadeBotijoes" type="number" defaultValue={inspection.glpQuantidadeBotijoes ?? ""} />
          <div>
            <p className="mb-1 text-sm font-medium text-zinc-700">Tipo</p>
            <div className="flex gap-4 text-sm">
              {["P13", "P45", "CENTRAL"].map((tipo) => (
                <label key={tipo} className="flex items-center gap-1.5">
                  <input type="radio" name="glpTipo" value={tipo} defaultChecked={inspection.glpTipo === tipo} />
                  {tipo === "CENTRAL" ? "Central" : tipo}
                </label>
              ))}
            </div>
          </div>
          <Check label="Central externa?" name="glpCentralExterna" defaultChecked={!!inspection.glpCentralExterna} />
          <Check label="Placa inflamável" name="glpPlacaInflamavel" defaultChecked={!!inspection.glpPlacaInflamavel} />
          <Check label="Placa proibido fumar" name="glpPlacaProibidoFumar" defaultChecked={!!inspection.glpPlacaProibidoFumar} />
        </div>
      </Section>

      <Section title="8. Instalação elétrica">
        <div className="flex flex-col gap-2">
          <Check label="Quadro identificado" name="eletricaQuadroIdentificado" defaultChecked={!!inspection.eletricaQuadroIdentificado} />
          <Check label="Sem improvisações" name="eletricaSemImprovisacoes" defaultChecked={!!inspection.eletricaSemImprovisacoes} />
          <Check label="Sem fios aparentes" name="eletricaSemFiosAparentes" defaultChecked={!!inspection.eletricaSemFiosAparentes} />
          <Check label="Placa de risco elétrico" name="eletricaPlacaRiscoEletrico" defaultChecked={!!inspection.eletricaPlacaRiscoEletrico} />
        </div>
      </Section>

      <Section title="9. CMAR (acabamentos)">
        <div className="flex flex-col gap-2">
          <Check label="Madeira" name="cmarMadeira" defaultChecked={!!inspection.cmarMadeira} />
          <Check label="Forro PVC" name="cmarForroPvc" defaultChecked={!!inspection.cmarForroPvc} />
          <Check label="Espuma acústica" name="cmarEspumaAcustica" defaultChecked={!!inspection.cmarEspumaAcustica} />
          <Check label="Cortinas" name="cmarCortinas" defaultChecked={!!inspection.cmarCortinas} />
          <Check label="Painéis decorativos" name="cmarPaineisDecorativos" defaultChecked={!!inspection.cmarPaineisDecorativos} />
        </div>
      </Section>

      <Section title="10. Documentos para renovação">
        <div className="flex flex-col gap-2">
          <Check label="AVCB anterior" name="docAvcbAnterior" defaultChecked={!!inspection.docAvcbAnterior} />
          <Check label="Projeto" name="docProjeto" defaultChecked={!!inspection.docProjeto} />
          <Check label="IPTU" name="docIptu" defaultChecked={!!inspection.docIptu} />
          <Check label="CNPJ" name="docCnpj" defaultChecked={!!inspection.docCnpj} />
          <Check label="Responsável legal" name="docResponsavelLegal" defaultChecked={!!inspection.docResponsavelLegal} />
        </div>
      </Section>

      <Section title="Observações / pendências">
        <textarea
          name="observacoes"
          defaultValue={inspection.observacoes ?? ""}
          rows={4}
          placeholder="Pendências identificadas e recomendações..."
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
        />
      </Section>
      </form>

      {/* Photos live outside the main form: HTML doesn't allow nested <form> elements,
          and each photo slot uploads independently through its own form/server action. */}
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-acl-navy">11. Fotos</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PHOTO_SECTIONS.map(({ secao, label }) => (
            <PhotoSlot
              key={secao}
              inspectionId={inspection.id}
              secao={secao}
              label={label}
              photos={photos.filter((p) => p.secao === secao)}
            />
          ))}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-14 z-10 flex justify-center gap-3 bg-gradient-to-t from-background to-transparent p-3 md:bottom-0 md:left-60">
        <button
          type="submit"
          form="inspection-main-form"
          className="rounded-lg border border-acl-navy bg-white px-4 py-2 text-sm font-semibold text-acl-navy shadow-md"
        >
          Salvar rascunho
        </button>
        <button
          type="submit"
          form="inspection-main-form"
          formAction={finalizeAction}
          className="rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-acl-red-mid"
        >
          Finalizar vistoria
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
  defaultOpen,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-xl bg-white shadow-sm [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-bold text-acl-navy">
        {title}
        <span className="text-zinc-400 group-open:rotate-180">⌄</span>
      </summary>
      <div className="border-t border-zinc-100 px-4 py-4">{children}</div>
    </details>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  step,
  required,
}: {
  label: string;
  name: string;
  defaultValue: string | number;
  type?: string;
  step?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-medium text-zinc-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        step={step}
        required={required}
        defaultValue={defaultValue}
        className="rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
      />
    </div>
  );
}

function Check({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-zinc-700">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

function Radio({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-zinc-700">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      {label} (sim)
    </label>
  );
}
