const json = (status, message) =>
  Response.json(message, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
const fail = (status) => json(status, { ok: false });
const maxBytes = 32768;

// Bound the request even when a streaming client omits Content-Length.
async function readBody(request) {
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes)
    return null;
  const bytes = new Uint8Array(maxBytes);
  let used = 0;
  for await (const chunk of request.body) {
    if (used + chunk.length > maxBytes) return null;
    bytes.set(chunk, used);
    used += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0, used)));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (url.hostname !== "quarkowl.fyi") {
      return request.method === "GET"
        ? json(200, { preview: true })
        : fail(403);
    }
    // Test credentials always produce a warning and cannot protect a live form.
    if (
      !env.TURNSTILE_SITE_KEY ||
      !env.TURNSTILE_SECRET ||
      /^[123]x0{8}/.test(env.TURNSTILE_SITE_KEY) ||
      /^[123]x0{8}/.test(env.TURNSTILE_SECRET) ||
      !env.CONTACT_TO ||
      !env.CONTACT_FROM
    )
      return fail(503);
    if (request.method === "GET")
      return json(200, { siteKey: env.TURNSTILE_SITE_KEY, preview: false });
    if (request.method !== "POST") return fail(405);
    if (request.headers.get("origin") !== url.origin) return fail(403);
    if (
      request.headers.get("content-type")?.split(";")[0] !== "application/json"
    )
      return fail(415);
    let body;
    try {
      body = await readBody(request);
    } catch {
      return fail(400);
    }
    if (!body) return fail(400);
    const field = (key) =>
      typeof body[key] === "string" ? body[key].trim() : "";
    const name = field("name"),
      email = field("email"),
      message = field("message"),
      token = field("token");
    if (
      !name ||
      name.length > 100 ||
      /[\r\n]/.test(name) ||
      !message ||
      message.length > 4000 ||
      email.length > 254 ||
      !/^[a-zA-Z0-9._%+~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email) ||
      body.consent !== "on" ||
      !token ||
      token.length > 2048
    )
      return fail(400);
    try {
      const result = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          body: new URLSearchParams({
            secret: env.TURNSTILE_SECRET,
            response: token,
          }),
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!result.ok) return fail(503);
      const check = await result.json();
      if (!check.success) return fail(403);
      if (check.hostname !== url.hostname || check.action !== "contact")
        return fail(403);
      await env.EMAIL.send({
        from: env.CONTACT_FROM,
        to: env.CONTACT_TO,
        replyTo: email,
        subject: "QuarkOwl website enquiry",
        text: ["Name: " + name, "Email: " + email, "", message].join("\n"),
      });
      return json(200, { ok: true });
    } catch {
      return fail(503);
    }
  },
};
