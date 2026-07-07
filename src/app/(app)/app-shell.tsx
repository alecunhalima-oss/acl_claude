"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const NAV_ITEMS = [
  { href: "/", label: "Início", icon: "🏠" },
  { href: "/clientes", label: "Igrejas", icon: "⛪" },
  { href: "/vistorias", label: "Vistorias", icon: "📋" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function AppShell({
  children,
  userName,
}: {
  children: React.ReactNode;
  userName: string;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-60 flex-col bg-acl-navy-dark text-white md:flex">
        <div className="flex items-center gap-2 px-5 py-6">
          <Image src="/brand/acl-logo.png" alt="ACL" width={40} height={40} />
          <div>
            <p className="text-sm font-bold leading-tight">ACL 360</p>
            <p className="text-[11px] leading-tight text-white/60">
              Gestão de Segurança
            </p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(pathname, item.href)
                  ? "bg-acl-red text-white"
                  : "text-white/80 hover:bg-white/10"
              }`}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/10 px-5 py-4">
          <p className="truncate text-xs text-white/70">{userName}</p>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="mt-2 text-xs font-semibold text-white/80 underline underline-offset-2 hover:text-white"
          >
            Sair
          </button>
        </div>
      </aside>

      {/* Top bar (mobile) */}
      <header className="flex items-center justify-between bg-acl-navy-dark px-4 py-3 text-white md:hidden">
        <div className="flex items-center gap-2">
          <Image src="/brand/acl-logo.png" alt="ACL" width={32} height={32} />
          <span className="text-sm font-bold">ACL 360</span>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-xs font-semibold text-white/80 underline underline-offset-2"
        >
          Sair
        </button>
      </header>

      <main className="flex-1 bg-background pb-20 md:pb-0">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-8">
          {children}
        </div>
      </main>

      {/* Bottom tab bar (mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-zinc-200 bg-white md:hidden">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
              isActive(pathname, item.href) ? "text-acl-red" : "text-zinc-500"
            }`}
          >
            <span className="text-lg" aria-hidden>
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
