"use client";

import { useMemo, useState } from "react";
import {
  calcularPopulacao,
  LOTACAO_MAXIMA_ALERTA,
  pessoasPorBanco,
  type Banco,
  type PessoaExtra,
} from "@/lib/population";

type TipoAssento = "CADEIRAS" | "BANCOS" | "MISTO";

export function PopulacaoField({
  initialTipoAssento,
  initialNumCadeiras,
  initialPessoasExtras,
  initialBancos,
}: {
  initialTipoAssento: TipoAssento;
  initialNumCadeiras: number | null;
  initialPessoasExtras: PessoaExtra[];
  initialBancos: Banco[];
}) {
  const [tipoAssento, setTipoAssento] = useState<TipoAssento>(
    initialTipoAssento
  );
  const [numCadeiras, setNumCadeiras] = useState<number>(
    initialNumCadeiras ?? 0
  );
  const [pessoasExtras, setPessoasExtras] = useState<PessoaExtra[]>(
    initialPessoasExtras.length ? initialPessoasExtras : []
  );
  const [bancos, setBancos] = useState<Banco[]>(
    initialBancos.length ? initialBancos : []
  );

  const total = useMemo(
    () =>
      calcularPopulacao({
        tipoAssento,
        numCadeiras,
        pessoasExtras,
        bancos,
      }),
    [tipoAssento, numCadeiras, pessoasExtras, bancos]
  );

  const mostraCadeiras = tipoAssento === "CADEIRAS" || tipoAssento === "MISTO";
  const mostraBancos = tipoAssento === "BANCOS" || tipoAssento === "MISTO";

  return (
    <div className="flex flex-col gap-4">
      <input type="hidden" name="pessoasExtrasJson" value={JSON.stringify(pessoasExtras)} />
      <input type="hidden" name="bancosJson" value={JSON.stringify(bancos)} />

      <div>
        <p className="mb-1 text-sm font-medium text-zinc-700">
          A igreja possui:
        </p>
        <div className="flex gap-4 text-sm">
          {(["CADEIRAS", "BANCOS", "MISTO"] as TipoAssento[]).map((opt) => (
            <label key={opt} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="tipoAssento"
                value={opt}
                checked={tipoAssento === opt}
                onChange={() => setTipoAssento(opt)}
              />
              {opt === "CADEIRAS" ? "Cadeiras" : opt === "BANCOS" ? "Bancos" : "Misto"}
            </label>
          ))}
        </div>
      </div>

      {mostraCadeiras && (
        <div className="flex flex-col gap-3 rounded-lg bg-zinc-50 p-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-700">
              Quantas cadeiras existem no salão?
            </label>
            <input
              type="number"
              name="numCadeiras"
              min={0}
              value={numCadeiras}
              onChange={(e) => setNumCadeiras(Number(e.target.value) || 0)}
              className="w-40 rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <p className="mb-1 text-xs font-medium text-zinc-500">
              Pessoas permanentes adicionais (músicos, diáconos, obreiros...)
            </p>
            {pessoasExtras.map((p, i) => (
              <div key={i} className="mb-1 flex items-center gap-2">
                <input
                  placeholder="Ex: Músicos"
                  value={p.label}
                  onChange={(e) =>
                    setPessoasExtras((arr) =>
                      arr.map((x, xi) =>
                        xi === i ? { ...x, label: e.target.value } : x
                      )
                    )
                  }
                  className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={p.quantidade}
                  onChange={(e) =>
                    setPessoasExtras((arr) =>
                      arr.map((x, xi) =>
                        xi === i
                          ? { ...x, quantidade: Number(e.target.value) || 0 }
                          : x
                      )
                    )
                  }
                  className="w-20 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPessoasExtras((arr) => arr.filter((_, xi) => xi !== i))
                  }
                  className="text-xs text-acl-red"
                >
                  remover
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setPessoasExtras((arr) => [...arr, { label: "", quantidade: 0 }])
              }
              className="mt-1 text-xs font-semibold text-acl-navy underline"
            >
              + adicionar
            </button>
          </div>
        </div>
      )}

      {mostraBancos && (
        <div className="flex flex-col gap-2 rounded-lg bg-zinc-50 p-3">
          <p className="text-xs font-medium text-zinc-500">
            Bancos (comprimento médio em metros ÷ 0,50 = pessoas por banco)
          </p>
          {bancos.map((b, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <input
                type="number"
                step="0.1"
                min={0}
                placeholder="Comprimento (m)"
                value={b.comprimentoM}
                onChange={(e) =>
                  setBancos((arr) =>
                    arr.map((x, xi) =>
                      xi === i
                        ? { ...x, comprimentoM: Number(e.target.value) || 0 }
                        : x
                    )
                  )
                }
                className="w-32 rounded-lg border border-zinc-300 px-3 py-1.5"
              />
              <input
                type="number"
                min={0}
                placeholder="Qtd. bancos"
                value={b.quantidade}
                onChange={(e) =>
                  setBancos((arr) =>
                    arr.map((x, xi) =>
                      xi === i
                        ? { ...x, quantidade: Number(e.target.value) || 0 }
                        : x
                    )
                  )
                }
                className="w-28 rounded-lg border border-zinc-300 px-3 py-1.5"
              />
              <span className="text-xs text-zinc-500">
                {pessoasPorBanco(b.comprimentoM)} pessoas/banco
              </span>
              <button
                type="button"
                onClick={() => setBancos((arr) => arr.filter((_, xi) => xi !== i))}
                className="text-xs text-acl-red"
              >
                remover
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setBancos((arr) => [...arr, { comprimentoM: 0, quantidade: 0 }])
            }
            className="mt-1 w-fit text-xs font-semibold text-acl-navy underline"
          >
            + adicionar banco
          </button>
        </div>
      )}

      <div className="rounded-lg border border-acl-navy/20 bg-white p-3">
        <p className="text-sm text-zinc-600">
          População calculada:{" "}
          <span className="text-lg font-bold text-acl-navy">{total}</span>{" "}
          pessoas
        </p>
        {total > LOTACAO_MAXIMA_ALERTA && (
          <p className="mt-1 text-sm font-semibold text-acl-red">
            ⚠ Atenção: população acima de {LOTACAO_MAXIMA_ALERTA} pessoas.
            Verificar enquadramento da IT 42.
          </p>
        )}
      </div>
    </div>
  );
}
