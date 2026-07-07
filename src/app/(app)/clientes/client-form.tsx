"use client";

import { useActionState } from "react";
import type { Client } from "@prisma/client";
import type { ClientFormState } from "./actions";

type Action = (
  state: ClientFormState,
  formData: FormData
) => Promise<ClientFormState>;

export function ClientForm({
  action,
  initial,
}: {
  action: Action;
  initial?: Client;
}) {
  const [state, formAction, pending] = useActionState<ClientFormState, FormData>(
    action,
    {}
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="Nome da igreja *" name="nome" defaultValue={initial?.nome} required />
      <Field
        label="Endereço *"
        name="endereco"
        defaultValue={initial?.endereco}
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Bairro" name="bairro" defaultValue={initial?.bairro ?? ""} />
        <Field label="Cidade" name="cidade" defaultValue={initial?.cidade ?? ""} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Telefone"
          name="telefone"
          defaultValue={initial?.telefone ?? ""}
        />
        <Field label="E-mail" name="email" defaultValue={initial?.email ?? ""} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="CNPJ" name="cnpj" defaultValue={initial?.cnpj ?? ""} />
        <Field
          label="Responsável legal"
          name="responsavelLegal"
          defaultValue={initial?.responsavelLegal ?? ""}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Nº do AVCB anterior"
          name="avcbAnteriorNumero"
          defaultValue={initial?.avcbAnteriorNumero ?? ""}
        />
        <Field
          label="Nº do projeto técnico"
          name="projetoTecnicoNumero"
          defaultValue={initial?.projetoTecnicoNumero ?? ""}
        />
      </div>
      <Field
        label="Área construída (m²)"
        name="areaConstruidaM2"
        defaultValue={
          initial?.areaConstruidaM2 != null ? String(initial.areaConstruidaM2) : ""
        }
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="observacoes" className="text-sm font-medium text-zinc-700">
          Observações
        </label>
        <textarea
          id="observacoes"
          name="observacoes"
          rows={3}
          defaultValue={initial?.observacoes ?? ""}
          placeholder="Ex: edificações, área total, situação do projeto técnico..."
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
        />
      </div>

      {state?.error && <p className="text-sm text-acl-red">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white hover:bg-acl-red-mid disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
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
        defaultValue={defaultValue ?? ""}
        required={required}
        className="rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
      />
    </div>
  );
}
