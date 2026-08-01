"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSessionToken,
  getSessionCookieName,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";

export type AuthState = { error?: string };

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim() || "Demo Reviewer";

  if (!verifyPassword(password)) {
    return { error: "Invalid password. Use the demo password from the README." };
  }

  const token = await createSessionToken(name);
  const jar = await cookies();
  jar.set(getSessionCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  redirect("/candidates");
}

export async function logoutAction(): Promise<void> {
  const jar = await cookies();
  jar.delete(getSessionCookieName());
  redirect("/login");
}

export async function requireReviewer() {
  const jar = await cookies();
  const session = await verifySessionToken(
    jar.get(getSessionCookieName())?.value,
  );
  if (!session) {
    redirect("/unauthorized");
  }
  return session;
}
