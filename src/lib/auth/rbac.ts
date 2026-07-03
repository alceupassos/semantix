export type UserRole = "admin" | "area_lead" | "board";

export function requireRole(
  role: UserRole | undefined,
  allowed: UserRole[]
): asserts role is UserRole {
  if (!role || !allowed.includes(role)) {
    throw new Error("Forbidden — insufficient role");
  }
}
