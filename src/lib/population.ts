export type PessoaExtra = { label: string; quantidade: number };
export type Banco = { comprimentoM: number; quantidade: number };

export type PopulacaoInput = {
  tipoAssento: "CADEIRAS" | "BANCOS" | "MISTO";
  numCadeiras?: number | null;
  pessoasExtras?: PessoaExtra[] | null;
  bancos?: Banco[] | null;
};

export const LOTACAO_MAXIMA_ALERTA = 250;

export function pessoasPorBanco(comprimentoM: number): number {
  if (!comprimentoM || comprimentoM <= 0) return 0;
  return Math.floor(comprimentoM / 0.5);
}

export function calcularPopulacao(input: PopulacaoInput): number {
  let total = 0;

  if (input.tipoAssento === "CADEIRAS" || input.tipoAssento === "MISTO") {
    total += input.numCadeiras ?? 0;
    for (const extra of input.pessoasExtras ?? []) {
      total += extra.quantidade || 0;
    }
  }

  if (input.tipoAssento === "BANCOS" || input.tipoAssento === "MISTO") {
    for (const banco of input.bancos ?? []) {
      total += pessoasPorBanco(banco.comprimentoM) * (banco.quantidade || 0);
    }
  }

  return total;
}
