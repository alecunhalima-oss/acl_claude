import { readFile } from "fs/promises";
import path from "path";
import imageSize from "image-size";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import type { Client, Inspection, Photo, SecaoFoto } from "@prisma/client";
import { UPLOADS_ROOT } from "@/lib/storage";

const ACL_NAVY = "16323F";
const ACL_RED = "E5231B";

const FOOTER_CONTACT =
  "aclgestaodeseguranca.com.br   |   contato@aclgestaodeseguranca.com.br   |   (11) 9 4319.4562 | (19) 9 9893.7829";

type InspectionWithRelations = Inspection & { photos: Photo[]; client: Client };

async function loadImageFromDisk(
  absolutePath: string
): Promise<{ buffer: Buffer; width: number; height: number; type: "jpg" | "png" | "gif" | "bmp" }> {
  const buffer = await readFile(absolutePath);
  return parseImageBuffer(buffer);
}

async function loadImageFromUrl(
  url: string
): Promise<{ buffer: Buffer; width: number; height: number; type: "jpg" | "png" | "gif" | "bmp" }> {
  const response = await fetch(url);
  const buffer = Buffer.from(await response.arrayBuffer());
  return parseImageBuffer(buffer);
}

function parseImageBuffer(
  buffer: Buffer
): { buffer: Buffer; width: number; height: number; type: "jpg" | "png" | "gif" | "bmp" } {
  const dimensions = imageSize(buffer);
  const rawType = (dimensions.type ?? "jpg").toLowerCase();
  const type: "jpg" | "png" | "gif" | "bmp" =
    rawType === "jpeg" ? "jpg" : (["jpg", "png", "gif", "bmp"].includes(rawType) ? (rawType as "jpg" | "png" | "gif" | "bmp") : "jpg");

  return {
    buffer,
    width: dimensions.width ?? 800,
    height: dimensions.height ?? 600,
    type,
  };
}

function fitBox(
  naturalWidth: number,
  naturalHeight: number,
  maxWidth: number,
  maxHeight: number
) {
  const ratio = Math.min(maxWidth / naturalWidth, maxHeight / naturalHeight, 1);
  return {
    width: Math.round(naturalWidth * ratio),
    height: Math.round(naturalHeight * ratio),
  };
}

async function photoImageRun(filePath: string, maxWidth: number, maxHeight: number) {
  const img = filePath.startsWith("http")
    ? await loadImageFromUrl(filePath)
    : await loadImageFromDisk(path.join(UPLOADS_ROOT, filePath.replace(/^\/api\/uploads\//, "")));
  const size = fitBox(img.width, img.height, maxWidth, maxHeight);
  return new ImageRun({ type: img.type, data: img.buffer, transformation: size });
}

function noBorders() {
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  return { top: none, bottom: none, left: none, right: none };
}

function labelValueCell(label: string, value: string, widthPct: number) {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 2, color: "CCCCCC" },
      bottom: { style: BorderStyle.SINGLE, size: 2, color: "CCCCCC" },
      left: { style: BorderStyle.SINGLE, size: 2, color: "CCCCCC" },
      right: { style: BorderStyle.SINGLE, size: 2, color: "CCCCCC" },
    },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [
          new TextRun({ text: `${label}: `, bold: true, size: 18 }),
          new TextRun({ text: value || "—", size: 18 }),
        ],
      }),
    ],
  });
}

function dataTable(inspection: InspectionWithRelations) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          labelValueCell(
            "Responsável pela Inspeção",
            inspection.inspetorId ? "ACL Soluções Contra Incêndio" : "—",
            50
          ),
          labelValueCell(
            "Data",
            inspection.dataVistoria.toLocaleDateString("pt-BR"),
            50
          ),
        ],
      }),
      new TableRow({
        children: [
          labelValueCell("Nome da Igreja", inspection.nomeIgreja, 60),
          labelValueCell("Bairro/Cidade", inspection.client.cidade ?? "—", 40),
        ],
      }),
      new TableRow({
        children: [labelValueCell("Endereço", inspection.endereco, 100)],
      }),
      new TableRow({
        children: [
          labelValueCell("CNPJ", inspection.client.cnpj ?? "—", 50),
          labelValueCell(
            "Responsável",
            inspection.responsavel ?? inspection.client.responsavelLegal ?? "—",
            50
          ),
        ],
      }),
      new TableRow({
        children: [
          labelValueCell(
            "Nº do Projeto Técnico",
            inspection.projetoTecnicoNumero ?? "—",
            50
          ),
          labelValueCell(
            "Área Construída",
            inspection.areaConstruidaM2 ? `${inspection.areaConstruidaM2} m²` : "—",
            50
          ),
        ],
      }),
      new TableRow({
        children: [
          labelValueCell(
            "Altura",
            inspection.alturaM ? `${inspection.alturaM} m` : "—",
            33
          ),
          labelValueCell(
            "Nº de Pavimentos",
            inspection.numPavimentos != null ? String(inspection.numPavimentos) : "—",
            33
          ),
          labelValueCell(
            "População Calculada",
            inspection.populacaoCalculada != null
              ? `${inspection.populacaoCalculada} pessoas`
              : "—",
            34
          ),
        ],
      }),
      new TableRow({
        children: [
          labelValueCell("Nº do AVCB anterior", inspection.avcbAnteriorNumero ?? "—", 50),
          labelValueCell("Tipologia", "F-2 — Local Religioso", 50),
        ],
      }),
    ],
  });
}

async function buildHeader(logo: { buffer: Buffer; width: number; height: number; type: "jpg" | "png" | "gif" | "bmp" }) {
  const logoSize = fitBox(logo.width, logo.height, 60, 60);

  return new Header({
    children: [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: noBorders(),
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 100, type: WidthType.PERCENTAGE },
                shading: { type: ShadingType.CLEAR, color: "auto", fill: ACL_NAVY },
                verticalAlign: VerticalAlign.CENTER,
                margins: { top: 120, bottom: 120, left: 160, right: 160 },
                borders: noBorders(),
                children: [
                  new Paragraph({
                    children: [
                      new ImageRun({
                        type: logo.type,
                        data: logo.buffer,
                        transformation: logoSize,
                      }),
                      new TextRun({
                        text: "   ACL GESTÃO DE SEGURANÇA CONTRA INCÊNDIO",
                        bold: true,
                        color: "FFFFFF",
                        size: 22,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function buildFooter() {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        border: {
          top: { style: BorderStyle.SINGLE, size: 4, color: ACL_RED },
        },
        children: [
          new TextRun({ text: FOOTER_CONTACT, size: 16, color: "555555" }),
        ],
      }),
    ],
  });
}

function tituloParagraph(inspection: InspectionWithRelations) {
  const cidade = inspection.client.cidade ?? "Campinas";
  const dataFmt = inspection.dataVistoria.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return [
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 200, after: 200 },
      children: [new TextRun({ text: `${cidade}, ${dataFmt}`, size: 20 })],
    }),
    new Paragraph({
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: "RELATÓRIO DE ANÁLISE DE VISTORIA TÉCNICA AVCB/CLCB — IGREJA",
          bold: true,
          underline: {},
          size: 26,
          color: ACL_NAVY,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: "Base normativa: Instrução Técnica 42/2025 (PTS) — Ocupação F-2, Local Religioso.",
          italics: true,
          size: 18,
        }),
      ],
    }),
  ];
}

function introLetter(inspection: InspectionWithRelations) {
  const cidade = inspection.client.cidade ?? "";
  return [
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `Prezado(a) responsável pela ${inspection.nomeIgreja}.`,
          underline: {},
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: `Em conformidade com a solicitação formulada, encaminhamos relatório de análise técnica referente à vistoria realizada no imóvel localizado em ${inspection.endereco}${
            cidade ? `, ${cidade}` : ""
          }, para fins de regularização junto ao Corpo de Bombeiros, de acordo com a Instrução Técnica 42/2025. Apresentamos a seguir os itens vistoriados no local, com as respectivas observações e recomendações.`,
        }),
      ],
    }),
  ];
}

const SECTION_LABELS: Record<SecaoFoto, string> = {
  FACHADA: "Fachada",
  SALAO: "Salão / Templo",
  EXTINTORES: "Extintores",
  ILUMINACAO: "Iluminação de Emergência",
  SAIDAS: "Saídas de Emergência",
  QUADRO_ELETRICO: "Instalação Elétrica",
  GLP: "GLP (Gás)",
  PENDENCIAS: "Pendências",
};

const SECTION_IT: Partial<Record<SecaoFoto, string>> = {
  EXTINTORES: "Instrução Técnica 21",
  ILUMINACAO: "Instrução Técnica 18",
  SAIDAS: "Instrução Técnica 11",
  QUADRO_ELETRICO: "Instrução Técnica 41",
  GLP: "Instrução Técnica 28",
  SALAO: "Instrução Técnica 42",
};

function sim(value: boolean | null | undefined) {
  return value ? "sim" : "não";
}

function narrativeFor(secao: SecaoFoto, inspection: InspectionWithRelations): string {
  switch (secao) {
    case "FACHADA":
      return `Registro fotográfico da fachada da edificação, utilizado para identificação do imóvel vistoriado: ${inspection.nomeIgreja}.`;

    case "SALAO": {
      const tipo =
        inspection.tipoAssento === "CADEIRAS"
          ? "cadeiras"
          : inspection.tipoAssento === "BANCOS"
          ? "bancos"
          : "cadeiras e bancos";
      const pop = inspection.populacaoCalculada ?? 0;
      return `Vista geral do salão principal, com assentos do tipo ${tipo}. População calculada: ${pop} pessoas. ${
        inspection.alertaLotacao
          ? "Atenção: lotação acima de 250 pessoas — verificar enquadramento específico na IT 42/2025."
          : "Lotação dentro do limite de referência (até 250 pessoas) para o enquadramento simplificado da IT 42/2025."
      }`;
    }

    case "EXTINTORES": {
      const tipos = (inspection.extintorTipos as string[] | null) ?? [];
      return `Foram identificados ${inspection.extintorQuantidade ?? 0} extintor(es), do(s) tipo(s) ${
        tipos.length ? tipos.join(", ") : "não informado(s)"
      }. Extintor próximo à entrada principal (até 5 m): ${sim(
        inspection.extintorProximoEntrada
      )}. Distância máxima de caminhamento (25 m) respeitada: ${sim(
        inspection.extintorDistanciaMaximaOk
      )}.`;
    }

    case "ILUMINACAO":
      return `A edificação ${sim(
        inspection.iluminacaoPossui
      )} possui iluminação de emergência instalada. Teste de funcionamento: ${
        inspection.iluminacaoFuncionando ? "funcionando normalmente" : "não funcionando"
      }. Distância entre luminárias: ${
        inspection.iluminacaoDistanciaLuminarias ?? "—"
      } m (máximo recomendado: 15 m).`;

    case "SAIDAS":
      return `${
        inspection.saidaUnica ? "A edificação possui apenas uma saída de emergência." : "A edificação possui mais de uma saída de emergência."
      } Largura da porta principal: ${
        inspection.larguraPortaCm ?? "—"
      } cm (mínimo exigido: 80 cm). Porta abre no sentido da fuga: ${sim(
        inspection.portaAbreSentidoFuga
      )}. Barra antipânico instalada: ${sim(
        inspection.possuiBarraAntipanico
      )}. Corredores livres e desobstruídos: ${sim(inspection.corredoresLivres)}.`;

    case "QUADRO_ELETRICO":
      return `Quadro elétrico identificado: ${sim(
        inspection.eletricaQuadroIdentificado
      )}. Sem improvisações: ${sim(
        inspection.eletricaSemImprovisacoes
      )}. Sem fios aparentes: ${sim(
        inspection.eletricaSemFiosAparentes
      )}. Placa de risco elétrico instalada: ${sim(
        inspection.eletricaPlacaRiscoEletrico
      )}.`;

    case "GLP":
      return `Existe cozinha no local: ${sim(inspection.glpExisteCozinha)}. ${
        inspection.glpExisteCozinha
          ? `Quantidade de botijões: ${inspection.glpQuantidadeBotijoes ?? "—"} (tipo ${
              inspection.glpTipo ?? "não informado"
            }). Central externa: ${sim(
              inspection.glpCentralExterna
            )}. Sinalização de inflamável: ${sim(
              inspection.glpPlacaInflamavel
            )}. Sinalização de proibido fumar: ${sim(inspection.glpPlacaProibidoFumar)}.`
          : ""
      }`;

    case "PENDENCIAS":
      return inspection.observacoes?.trim()
        ? inspection.observacoes
        : "Nenhuma pendência adicional registrada nesta vistoria.";

    default:
      return "";
  }
}

async function buildPhotoItems(
  inspection: InspectionWithRelations,
  photosBySection: Map<SecaoFoto, Photo[]>
) {
  const items: (Paragraph | Table)[] = [];
  let counter = 1;

  for (const secao of Object.keys(SECTION_LABELS) as SecaoFoto[]) {
    const photos = photosBySection.get(secao) ?? [];
    if (photos.length === 0) continue;

    for (const photo of photos) {
      const numero = String(counter).padStart(2, "0");
      const imageRun = await photoImageRun(photo.filePath, 220, 220);
      const itRef = SECTION_IT[secao];

      items.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 40, type: WidthType.PERCENTAGE },
                  verticalAlign: VerticalAlign.CENTER,
                  margins: { top: 100, bottom: 100, left: 100, right: 100 },
                  children: [new Paragraph({ children: [imageRun] })],
                }),
                new TableCell({
                  width: { size: 60, type: WidthType.PERCENTAGE },
                  margins: { top: 100, bottom: 100, left: 150, right: 100 },
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({ text: `Foto ${numero}:`, bold: true, underline: {} }),
                      ],
                    }),
                    new Paragraph({
                      spacing: { before: 100 },
                      children: [new TextRun({ text: narrativeFor(secao, inspection), size: 20 })],
                    }),
                  ],
                }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 40, type: WidthType.PERCENTAGE },
                  margins: { top: 60, bottom: 60, left: 100, right: 100 },
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({ text: `Local: ${SECTION_LABELS[secao]}`, bold: true, size: 18 }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 60, type: WidthType.PERCENTAGE },
                  margins: { top: 60, bottom: 60, left: 150, right: 100 },
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: itRef ? `Referência: ${itRef}.` : "",
                          bold: true,
                          size: 18,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { after: 300 }, children: [] })
      );

      counter += 1;
    }
  }

  return items;
}

function conclusaoTecnica(inspection: InspectionWithRelations) {
  const pendencias: string[] = [];

  if (inspection.alertaLotacao)
    pendencias.push("Lotação calculada acima de 250 pessoas — reavaliar enquadramento na IT 42/2025.");
  if (inspection.larguraPortaCm != null && inspection.larguraPortaCm < 80)
    pendencias.push("Largura da porta principal abaixo do mínimo de 80 cm.");
  if (inspection.extintorProximoEntrada === false)
    pendencias.push("Não há extintor a até 5 m da entrada principal.");
  if (inspection.iluminacaoPossui === false)
    pendencias.push("Ausência de iluminação de emergência.");
  if (inspection.iluminacaoFuncionando === false)
    pendencias.push("Iluminação de emergência instalada, porém não funcionando.");
  if (
    (inspection.populacaoCalculada ?? 0) > 100 &&
    inspection.possuiBarraAntipanico === false
  )
    pendencias.push("Ausência de barra antipânico (obrigatória acima de 100 pessoas).");
  if (inspection.eletricaSemFiosAparentes === false)
    pendencias.push("Fiação elétrica aparente/improvisada identificada.");
  if (inspection.glpExisteCozinha && inspection.glpCentralExterna === false)
    pendencias.push("Central de GLP não instalada em área externa.");

  const documentosFaltantes = [
    ["AVCB anterior", inspection.docAvcbAnterior],
    ["Projeto aprovado", inspection.docProjeto],
    ["IPTU atualizado", inspection.docIptu],
    ["CNPJ", inspection.docCnpj],
    ["Dados do responsável legal", inspection.docResponsavelLegal],
  ]
    .filter(([, ok]) => ok === false)
    .map(([label]) => `Documento pendente: ${label}.`);

  pendencias.push(...documentosFaltantes);

  const paragraphs: Paragraph[] = [
    new Paragraph({
      spacing: { before: 300, after: 200 },
      children: [new TextRun({ text: "Conclusão Técnica", bold: true, size: 24, color: ACL_NAVY })],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `Este relatório apresenta os itens vistoriados pela equipe da ACL Soluções Contra Incêndio na ${inspection.nomeIgreja}, com base na Instrução Técnica 42/2025 (ocupação F-2, local religioso).`,
        }),
      ],
    }),
  ];

  if (inspection.observacoes?.trim()) {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({ text: "Observações gerais: ", bold: true }),
          new TextRun({ text: inspection.observacoes }),
        ],
      })
    );
  }

  if (pendencias.length > 0) {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [new TextRun({ text: "Pendências identificadas:", bold: true, color: ACL_RED })],
      })
    );
    for (const p of pendencias) {
      paragraphs.push(
        new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: p })] })
      );
    }
  } else {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: "Não foram identificadas pendências críticas nos itens vistoriados.",
            bold: true,
          }),
        ],
      })
    );
  }

  paragraphs.push(
    new Paragraph({
      spacing: { before: 300 },
      children: [new TextRun({ text: "Atenciosamente," })],
    }),
    new Paragraph({
      children: [new TextRun({ text: "ACL Soluções Contra Incêndio", bold: true })],
    })
  );

  return paragraphs;
}

export async function generateInspectionDocx(
  inspection: InspectionWithRelations
): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), "public", "brand", "acl-logo.png");
  const logo = await loadImageFromDisk(logoPath);

  const photosBySection = new Map<SecaoFoto, Photo[]>();
  for (const photo of inspection.photos) {
    const list = photosBySection.get(photo.secao) ?? [];
    list.push(photo);
    photosBySection.set(photo.secao, list);
  }

  const photoItems = await buildPhotoItems(inspection, photosBySection);

  const doc = new Document({
    sections: [
      {
        headers: { default: await buildHeader(logo) },
        footers: { default: buildFooter() },
        properties: { page: { margin: { top: 1600, bottom: 1200 } } },
        children: [
          ...tituloParagraph(inspection),
          dataTable(inspection),
          new Paragraph({ spacing: { before: 300, after: 200 }, children: [] }),
          ...introLetter(inspection),
          ...photoItems,
          ...conclusaoTecnica(inspection),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
