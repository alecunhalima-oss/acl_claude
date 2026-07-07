import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { SetupForm } from "./setup-form";

export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const expectedToken = process.env.SETUP_TOKEN;
  const userCount = await prisma.user.count();

  const blocked = !expectedToken || !token || token !== expectedToken || userCount > 0;

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-acl-navy-dark px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center gap-2">
          <Image
            src="/brand/acl-logo.png"
            alt="ACL Soluções Contra Incêndio"
            width={96}
            height={96}
            priority
          />
          <h1 className="text-xl font-bold text-acl-navy">ACL 360</h1>
          <p className="text-sm text-zinc-500">Configuração inicial</p>
        </div>

        {userCount > 0 ? (
          <p className="text-center text-sm text-zinc-600">
            A configuração inicial já foi concluída. Acesse{" "}
            <a href="/login" className="font-semibold text-acl-red">
              /login
            </a>
            .
          </p>
        ) : blocked ? (
          <p className="text-center text-sm text-zinc-600">
            Link de configuração inválido ou expirado.
          </p>
        ) : (
          <SetupForm token={token!} />
        )}
      </div>
    </div>
  );
}
