import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionCookieName, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

  // Resolve under project root only — block path traversal
  const root = process.cwd();
  const absolute = path.resolve(root, assessment.cvPath);
  if (!absolute.startsWith(root)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  try {
    const content = await readFile(absolute, "utf8");
    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Content-Disposition": `inline; filename="cv-${candidateId}.txt"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "CV file missing" }, { status: 404 });
  }
}
