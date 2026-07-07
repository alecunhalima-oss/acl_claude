"use client";

import { useState } from "react";

export function DeleteButton({
  action,
  label = "Excluir",
  confirmText = "Tem certeza que deseja excluir? Esta ação não pode ser desfeita.",
  className,
}: {
  action: () => Promise<void>;
  label?: string;
  confirmText?: string;
  className?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="text-xs text-zinc-500">{confirmText}</span>
        <button
          type="button"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            try {
              await action();
            } finally {
              setPending(false);
            }
          }}
          className="rounded-lg bg-acl-red px-3 py-1.5 text-xs font-semibold text-white hover:bg-acl-red-mid disabled:opacity-60"
        >
          {pending ? "Excluindo..." : "Sim, excluir"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
        >
          Cancelar
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className={
        className ??
        "rounded-lg border border-acl-red/40 px-3 py-2 text-xs font-semibold text-acl-red hover:bg-acl-red hover:text-white"
      }
    >
      {label}
    </button>
  );
}
