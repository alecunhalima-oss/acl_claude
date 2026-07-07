import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForms } from "./profile-forms";
import { LogoutButton } from "./logout-button";

export default async function PerfilPage() {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) redirect("/login");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-acl-navy">Meu perfil</h1>
        <p className="text-sm text-zinc-500">
          Suas informações de usuário e segurança.
        </p>
      </div>

      <ProfileForms
        user={{
          name: user.name,
          email: user.email,
          telefone: user.telefone,
          cargo: user.cargo,
          photoPath: user.photoPath,
          role: user.role,
        }}
      />

      <LogoutButton />
    </div>
  );
}
