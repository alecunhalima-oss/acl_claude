import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AppShell } from "./app-shell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <AppShell userName={session.user.name ?? session.user.email ?? "Usuário"}>
      {children}
    </AppShell>
  );
}
