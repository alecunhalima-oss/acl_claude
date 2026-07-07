"use client";

import { useActionState } from "react";
import { createFirstAdmin, type SetupState } from "./actions";

export function SetupForm({ token }: { token: string }) {
  const action = createFirstAdmin.bind(null, token);
  const [state, formAction, pending] = useActionState<SetupState, FormData>(
    action,
    {}
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium text-zinc-700">
          Seu nome
        </label>
        <input
          id="name"
          name="name"
          required
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium text-zinc-700">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium text-zinc-700">
          Senha (mínimo 8 caracteres)
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
        />
      </div>
      {state?.error && <p className="text-sm text-acl-red">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white hover:bg-acl-red-mid disabled:opacity-60"
      >
        {pending ? "Criando..." : "Criar conta de administrador"}
      </button>
    </form>
  );
}
