/** Contact checks shared by the brief (browser) and /api/contact (server). */

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/** 8 to 15 digits, local or international, with the usual separators. */
export const isPhone = (v: string) =>
  /^\+?[\d\s().\/-]+$/.test(v) && /^\d{8,15}$/.test(v.replace(/\D/g, ""));

/**
 * At least one way to answer, and nothing mistyped: a wrong number beside a
 * right address is still worth pointing out. Returns the fields to correct.
 */
export function contactErrors(email: string, phone: string): ("phone" | "email")[] {
  if (!email && !phone) return ["phone", "email"];
  const bad: ("phone" | "email")[] = [];
  if (phone && !isPhone(phone)) bad.push("phone");
  if (email && !isEmail(email)) bad.push("email");
  return bad;
}
