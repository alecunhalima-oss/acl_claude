import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "./login-form";
import { AclLogo } from "@/components/acl-logo";

export default async function LoginPage() {
  const session = await auth();
  if (session) redirect("/");

  return (
    <div className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden bg-gradient-to-br from-acl-navy to-acl-navy-dark px-4 py-12">
      {/* subtle brand accents */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-acl-red/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-acl-red/10 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="rounded-3xl border border-white/10 bg-white p-8 shadow-2xl">
          <div className="mb-6 flex flex-col items-center gap-3">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white p-3 ring-1 ring-zinc-100">
              <AclLogo size={80} />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight text-acl-navy">
                ACL 360
              </h1>
              <p className="text-sm text-zinc-500">
                Gestão de Segurança Contra Incêndio
              </p>
            </div>
          </div>
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-white/40">
          Soluções que salvam vidas
        </p>
      </div>
    </div>
  );
}
