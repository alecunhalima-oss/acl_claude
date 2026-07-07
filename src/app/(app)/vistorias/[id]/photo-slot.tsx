"use client";

import { useRef } from "react";
import Image from "next/image";
import type { SecaoFoto } from "@prisma/client";
import { deleteInspectionPhoto, uploadInspectionPhoto } from "../actions";

type PhotoDto = { id: string; filePath: string };

export function PhotoSlot({
  inspectionId,
  secao,
  label,
  photos,
}: {
  inspectionId: string;
  secao: SecaoFoto;
  label: string;
  photos: PhotoDto[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const uploadAction = uploadInspectionPhoto.bind(null, inspectionId, secao);

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-zinc-50 p-3">
      <p className="text-sm font-medium text-zinc-700">
        <span aria-hidden>📷</span> {label}
      </p>

      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((p) => (
            <div key={p.id} className="relative">
              <Image
                src={p.filePath}
                alt={label}
                width={88}
                height={88}
                className="h-[88px] w-[88px] rounded-lg object-cover"
              />
              <form
                action={deleteInspectionPhoto.bind(null, p.id, inspectionId)}
              >
                <button
                  type="submit"
                  aria-label="Remover foto"
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-acl-red text-[10px] font-bold text-white shadow"
                >
                  ×
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      <form ref={formRef} action={uploadAction} className="flex items-center gap-2">
        <input
          type="file"
          name="file"
          accept="image/*"
          capture="environment"
          onChange={() => formRef.current?.requestSubmit()}
          className="flex-1 text-xs text-zinc-500 file:mr-2 file:rounded-lg file:border-0 file:bg-acl-navy file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
        />
      </form>
    </div>
  );
}
