import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await auth();
  if (session) redirect("/");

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
          <p className="text-sm text-zinc-500">Sistema de gestão</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
