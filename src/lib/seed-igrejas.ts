// Lista inicial de igrejas (Assembleia de Deus) enviada pela ACL.
// Informações parciais — serão complementadas pelo usuário no sistema.
// cidade assumida como Jundiaí-SP (bairros da relação); confirmar se necessário.

export type IgrejaSeed = {
  nome: string;
  endereco: string;
  bairro?: string;
  cidade?: string;
  areaConstruidaM2?: number;
  projetoTecnicoNumero?: string;
  observacoes?: string;
};

export const IGREJAS_SEED: IgrejaSeed[] = [
  {
    nome: "Assembleia de Deus — Jardim do Lago",
    endereco: "Av. Dr. Nelson Villaça, nº 555",
    bairro: "Jardim do Lago",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 1884,
    projetoTecnicoNumero: "189280/3525904/2019",
    observacoes:
      "4 edificações: nº 555 (569 m²), nº 561 (452 m²), nº 559 (220 m²), nº 557 (643 m²). Área total: 1.884 m². Projeto Técnico 189280/3525904/2019 — VENCIDO.",
  },
  {
    nome: "Assembleia de Deus — Caxambú",
    endereco: "Av. Archangelo Sibinel, nº 0",
    bairro: "Jardim Vera Cruz",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 315,
    observacoes: "Área construída: 315 m².",
  },
  {
    nome: "Assembleia de Deus — Retiro",
    endereco: "Rua Maestro Paulo Mario de Souza, nº 49",
    bairro: "Retiro",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 303,
    observacoes: "Área construída: 303 m².",
  },
  {
    nome: "Assembleia de Deus — Jundiaí Mirim",
    endereco: "Av. Dona Ana Camargo de Oliveira, nº 181",
    bairro: "Jundiaí Mirim",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 240,
    observacoes: "Área construída: 240 m².",
  },
  {
    nome: "Assembleia de Deus — Vila Esperança",
    endereco: "Av. Nações Unidas, nº 1954",
    bairro: "Vila Esperança",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 246,
    observacoes:
      "2 edificações: nº 1954 (92 m²), nº 1960 (154 m²). Área total: 246 m².",
  },
  {
    nome: "Assembleia de Deus — Colônia",
    endereco: "Tv. Egydio de Matheo, nº 0",
    bairro: "Jardim Colônia",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 551,
    observacoes: "Área construída: 551 m². ⚠ Conferir o endereço da congregação.",
  },
  {
    nome: "Assembleia de Deus — Jd. Tarumã",
    endereco: "Rua Bahia, nº 612",
    bairro: "Jardim Tarumã",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 517,
    observacoes: "Área construída: 517 m².",
  },
  {
    nome: "Assembleia de Deus — Ruy Barbosa",
    endereco: "Rua Angra dos Reis, nº 0",
    bairro: "Ruy Barbosa",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 852,
    observacoes: "Área construída: 852 m². ⚠ Conferir o endereço da congregação.",
  },
  {
    nome: "Assembleia de Deus — Sede",
    endereco: "Rua Fortunato Mori, nº 436",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 1884,
    projetoTecnicoNumero: "004437/3525904/2017",
    observacoes:
      "2 edificações: nº 436 (566 m²), nº 437 (1.318 m²). Área total: 1.884 m². Projeto Técnico 004437/3525904/2017 — VENCIDO.",
  },
  {
    nome: "Assembleia de Deus — Vila Hortolândia",
    endereco: "Av. Candido Majola, nº 0",
    bairro: "Vila Hortolândia",
    cidade: "Jundiaí - SP",
    areaConstruidaM2: 746,
    projetoTecnicoNumero: "115948/3525904/2014",
    observacoes:
      "2 edificações: nº 0 (380 m²) e nº 0 (366 m²). Área total: 746 m². Projeto Técnico 115948/3525904/2014 — VENCIDO.",
  },
];
