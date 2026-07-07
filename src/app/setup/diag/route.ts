import { NextResponse } from "next/server";

// Marcador de versão: se mudar aqui e aparecer na página, o deploy novo subiu.
const VERSION = "diag-1 (2026-07-07)";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const expected = process.env.SETUP_TOKEN;
  if (!expected || token !== expected) {
    return NextResponse.json({ error: "Token inválido." }, { status: 403 });
  }

  // Só booleanos — nunca expõe os valores dos segredos.
  const flags = {
    versao: VERSION,
    BLOB_READ_WRITE_TOKEN: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    DATABASE_URL: Boolean(process.env.DATABASE_URL),
    AUTH_SECRET: Boolean(process.env.AUTH_SECRET),
    SETUP_TOKEN: Boolean(process.env.SETUP_TOKEN),
    NA_VERCEL: Boolean(process.env.VERCEL),
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "desconhecido",
    commitMsg: process.env.VERCEL_GIT_COMMIT_MESSAGE?.split("\n")[0] ?? "",
  };

  const ok = (b: boolean) => (b ? "✅ presente" : "❌ AUSENTE");
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Diagnóstico ACL 360</title>
<style>body{font-family:Arial,sans-serif;background:#0d1f28;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px}
.card{background:#fff;color:#16323f;border-radius:16px;padding:28px;max-width:560px;width:100%}
h1{font-size:18px;margin:0 0 16px}table{width:100%;border-collapse:collapse;font-size:14px}
td{padding:8px 6px;border-bottom:1px solid #eee}td:first-child{font-weight:600}</style></head>
<body><div class="card"><h1>Diagnóstico do ambiente — ACL 360</h1><table>
<tr><td>Versão do código no ar</td><td>${flags.versao}</td></tr>
<tr><td>Commit</td><td>${flags.commit} — ${flags.commitMsg}</td></tr>
<tr><td>Rodando na Vercel</td><td>${ok(flags.NA_VERCEL)}</td></tr>
<tr><td>Token de fotos (BLOB)</td><td>${ok(flags.BLOB_READ_WRITE_TOKEN)}</td></tr>
<tr><td>Banco de dados (DATABASE_URL)</td><td>${ok(flags.DATABASE_URL)}</td></tr>
<tr><td>Segredo de login (AUTH_SECRET)</td><td>${ok(flags.AUTH_SECRET)}</td></tr>
</table></div></body></html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
