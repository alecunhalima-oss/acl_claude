import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { IGREJAS_SEED } from "@/lib/seed-igrejas";

// Token-protected, idempotent seed of the initial church list.
// Visit /setup/igrejas?token=SETUP_TOKEN once on the deployed site.
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const expected = process.env.SETUP_TOKEN;

  if (!expected || token !== expected) {
    return NextResponse.json({ error: "Token inválido." }, { status: 403 });
  }

  const created: string[] = [];
  const skipped: string[] = [];

  for (const igreja of IGREJAS_SEED) {
    const exists = await prisma.client.findFirst({
      where: { nome: igreja.nome },
      select: { id: true },
    });
    if (exists) {
      skipped.push(igreja.nome);
      continue;
    }
    await prisma.client.create({ data: igreja });
    created.push(igreja.nome);
  }

  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cadastro inicial de igrejas</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;background:#0d1f28;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px}
  .card{background:#fff;color:#16323f;border-radius:16px;padding:28px;max-width:520px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.3)}
  h1{font-size:20px;margin:0 0 4px}
  p{color:#52616b;font-size:14px;margin:0 0 16px}
  ul{margin:0;padding-left:18px;font-size:14px}
  .ok{color:#137a3f}.skip{color:#9a6b00}
  a{display:inline-block;margin-top:20px;background:#e5231b;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:700;font-size:14px}
</style></head><body><div class="card">
<h1>Cadastro inicial de igrejas</h1>
<p>${created.length} cadastrada(s), ${skipped.length} já existia(m).</p>
<ul>
${created.map((n) => `<li class="ok">✓ ${n}</li>`).join("")}
${skipped.map((n) => `<li class="skip">• ${n} (já existia)</li>`).join("")}
</ul>
<a href="/clientes">Ver igrejas no sistema →</a>
</div></body></html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
