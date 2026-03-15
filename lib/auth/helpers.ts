// lib/auth/helpers.ts
import { getServerSession } from "next-auth";
import { authOptions } from "./config";
import type { Role } from "@/types/user";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireRole(roles: Role[]) {
  const user = await requireAuth();
  if (!roles.includes(user.role as Role)) throw new Error("FORBIDDEN");
  return user;
}

export function isAdmin(role: Role) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

export function canWrite(role: Role) {
  return ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"].includes(role);
}
