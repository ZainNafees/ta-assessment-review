import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionCookieName, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/db";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function isPathInsideRoot(root: string, absolute: string): boolean {
  const relative = path.relative(path.resolve(root), path.resolve(absolute));
  return relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);
}

/**
 * Private CV proxy: never expose Assessment.cvPath to the browser.
 * Only authenticated reviewers can fetch the file bytes.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ candidateId: string }> },
) {
  const jar = await cookies();
  const session = await verifySessionToken(
    jar.get(getSessionCookieName())?.value,
  );
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { candidateId } = await context.params;
  const assessment = await prisma.assessment.findUnique({
    where: { candidateId },
    select: { cvPath: true },
  });

  if (!assessment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const root = process.cwd();
  const absolute = path.resolve(root, assessment.cvPath);
  if (!isPathInsideRoot(root, absolute)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  try {
    const content = await readFile(absolute, "utf8");
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Private CV</title>
  <style>
    :root { color-scheme: light; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: "Segoe UI", system-ui, sans-serif;
      background: #f3f0ea;
      color: #1c1915;
    }
    main {
      max-width: 42rem;
      margin: 0 auto;
      padding: 2rem 1.25rem 3rem;
    }
    p.meta {
      margin: 0 0 1rem;
      font-size: 0.8rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #5c564c;
    }
    pre {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-word;
      line-height: 1.55;
      font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
      font-size: 0.95rem;
      background: #fffcf7;
      border: 1px solid #d4cdc0;
      border-radius: 0.75rem;
      padding: 1.25rem 1.35rem;
    }
  </style>
</head>
<body>
  <main>
    <p class="meta">Authenticated private CV</p>
    <pre>${escapeHtml(content.trim())}</pre>
  </main>
</body>
</html>`;

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Content-Disposition": `inline; filename="cv-${candidateId}.html"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "CV file missing" }, { status: 404 });
  }
}
