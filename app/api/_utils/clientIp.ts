// IP del visitante, para pasársela a Cloudflare Turnstile en la verificación.
export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}
