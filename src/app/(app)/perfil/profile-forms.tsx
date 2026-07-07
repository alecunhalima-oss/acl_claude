"use client";

/* eslint-disable @next/next/no-img-element */

import { useActionState, useRef } from "react";
import {
  updateProfile,
  updateProfilePhoto,
  removeProfilePhoto,
  changePassword,
  type ProfileState,
  type PasswordState,
} from "./actions";

type UserDto = {
  name: string;
  email: string;
  telefone: string | null;
  cargo: string | null;
  photoPath: string | null;
  role: string;
};

export function ProfileForms({ user }: { user: UserDto }) {
  return (
    <div className="flex flex-col gap-6">
      <PhotoCard user={user} />
      <InfoCard user={user} />
      <PasswordCard />
    </div>
  );
}

function PhotoCard({ user }: { user: UserDto }) {
  const formRef = useRef<HTMLFormElement>(null);

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
      {user.photoPath ? (
        <img
          src={user.photoPath}
          alt={user.name}
          className="h-20 w-20 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-acl-red text-2xl font-bold text-white">
          {initials || "?"}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-zinc-700">Foto de perfil</p>
        <div className="flex flex-wrap gap-2">
          <form ref={formRef} action={updateProfilePhoto}>
            <label className="cursor-pointer rounded-lg bg-acl-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-acl-navy-dark">
              Trocar foto
              <input
                type="file"
                name="file"
                accept="image/*"
                className="hidden"
                onChange={() => formRef.current?.requestSubmit()}
              />
            </label>
          </form>
          {user.photoPath && (
            <form action={removeProfilePhoto}>
              <button
                type="submit"
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
              >
                Remover
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ user }: { user: UserDto }) {
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(
    updateProfile,
    {}
  );

  return (
    <form action={formAction} className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-bold text-acl-navy">Dados pessoais</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nome" name="name" defaultValue={user.name} required />
        <Field label="Cargo / função" name="cargo" defaultValue={user.cargo ?? ""} placeholder="Ex: Inspetor técnico" />
        <Field label="Telefone" name="telefone" defaultValue={user.telefone ?? ""} placeholder="(00) 00000-0000" />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-zinc-700">E-mail</label>
          <input
            value={user.email}
            disabled
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-400"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-acl-red px-4 py-2 text-sm font-semibold text-white hover:bg-acl-red-mid disabled:opacity-60"
        >
          {pending ? "Salvando..." : "Salvar alterações"}
        </button>
        {state.ok && <span className="text-sm text-green-600">Salvo!</span>}
        {state.error && <span className="text-sm text-acl-red">{state.error}</span>}
      </div>
    </form>
  );
}

function PasswordCard() {
  const [state, formAction, pending] = useActionState<PasswordState, FormData>(
    changePassword,
    {}
  );

  return (
    <form action={formAction} className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-bold text-acl-navy">Alterar senha</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Senha atual" name="current" type="password" required />
        <Field label="Nova senha" name="next" type="password" required />
        <Field label="Confirmar nova senha" name="confirm" type="password" required />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-acl-navy px-4 py-2 text-sm font-semibold text-white hover:bg-acl-navy-dark disabled:opacity-60"
        >
          {pending ? "Alterando..." : "Alterar senha"}
        </button>
        {state.ok && <span className="text-sm text-green-600">Senha alterada!</span>}
        {state.error && <span className="text-sm text-acl-red">{state.error}</span>}
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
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
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        className="rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-acl-navy focus:outline-none focus:ring-1 focus:ring-acl-navy"
      />
    </div>
  );
}
