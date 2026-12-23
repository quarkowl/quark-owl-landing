import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";
import { readFileSync, existsSync } from "node:fs";

const origin = "https://quarkowl.fyi";
const from = "web@example.net",
  to = "inbox@example.org";
const payload = {
  name: "Ada",
  email: "ada@example.com",
  message: "Hello!",
  token: "token",
  consent: "on",
};

function setup(t, verification = {}) {
  const sent = [];
  const env = {
    CONTACT_TO: to,
    CONTACT_FROM: from,
    TURNSTILE_SITE_KEY: "public",
    TURNSTILE_SECRET: "private",
    EMAIL: {
      async send(mail) {
        sent.push(mail);
      },
    },
  };
  const verify = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(
      url,
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    );
    assert.equal(options.body.get("secret"), "private");
    assert.equal(options.body.get("response"), payload.token);
    return Response.json({
      success: true,
      hostname: "quarkowl.fyi",
      action: "contact",
      ...verification,
    });
  });
  const post = (fields = {}, source = origin) =>
    worker.fetch(
      new Request(origin + "/api/contact", {
        method: "POST",
        headers: { origin: source, "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ...fields }),
      }),
      env,
    );
  return { sent, env, post, verify };
}
test("the browser receives only the public key and preview flag", async (t) => {
  const { env } = setup(t);
  const response = await worker.fetch(
    new Request(origin + "/api/contact"),
    env,
  );
  assert.deepEqual(await response.json(), {
    siteKey: "public",
    preview: false,
  });
});
test("a valid submission sends one plain-text email to the configured recipient", async (t) => {
  const { sent, post } = setup(t);
  const result = await post({
    to: "override@example.com",
    from: "override@example.com",
  });
  assert.deepEqual(await result.json(), { ok: true });
  assert.deepEqual(sent, [
    {
      from,
      to,
      replyTo: payload.email,
      subject: "QuarkOwl website enquiry",
      text: "Name: Ada\nEmail: ada@example.com\n\nHello!",
    },
  ]);
});
test("invalid, oversized or cross-origin requests cannot trigger verification or notification", async (t) => {
  const { sent, post, verify } = setup(t);
  for (const invalid of [
    { name: " " },
    { email: "a@b.co\nBcc: other@example.com" },
    { message: "x".repeat(4001) },
    { extra: "x".repeat(40000) },
    { token: "" },
    { consent: false },
  ]) {
    assert.equal((await post(invalid)).status, 400);
  }
  assert.equal((await post({}, "https://example.org")).status, 403);
  assert.equal(verify.mock.callCount(), 0);
  assert.equal(sent.length, 0);
});
for (const check of [
  { success: false },
  { hostname: "unrelated.test" },
  { action: "other" },
]) {
  test("rejects Turnstile result " + JSON.stringify(check), async (t) => {
    const { sent, post } = setup(t, check);
    assert.equal((await post()).status, 403);
    assert.equal(sent.length, 0);
  });
}
test("provider errors stay private and do not return success", async (t) => {
  const { env, post } = setup(t);
  env.EMAIL.send = async () => {
    throw Error(to);
  };
  const response = await post();
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { ok: false });
  delete env.CONTACT_TO;
  assert.equal((await post()).status, 503);
});
test("local HTML links and assets resolve, and no email addresses are published", () => {
  for (const file of [
    "index.html",
    "privacy.html",
    "terms.html",
    "404.html",
    "site.js",
    "contact.js",
  ]) {
    const html = readFileSync("site/" + file, "utf8");
    assert.doesNotMatch(html, /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
    for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (url.startsWith("https:")) continue;
      const [path, fragment] = url.split("#");
      assert.ok(existsSync("site/" + path), url);
      if (fragment)
        assert.ok(
          readFileSync("site/" + (path || file), "utf8").includes(
            'id="' + fragment + '"',
          ),
          url,
        );
    }
  }
});

test("test credentials are never served on the public site", async (t) => {
  for (const key of ["TURNSTILE_SITE_KEY", "TURNSTILE_SECRET"]) {
    const { env, sent, post } = setup(t);
    env[key] = "1x00000000000000000000AA";
    const response = await worker.fetch(
      new Request(origin + "/api/contact"),
      env,
    );
    assert.equal(response.status, 503);
    assert.equal((await post()).status, 503);
    assert.equal(sent.length, 0);
  }
});
test("local previews have no CAPTCHA widget or email delivery", async (t) => {
  const { env } = setup(t);
  const endpoint = "http://localhost:8795/api/contact";
  const response = await worker.fetch(new Request(endpoint), env);
  assert.deepEqual(await response.json(), { preview: true });
  assert.equal(
    (await worker.fetch(new Request(endpoint, { method: "POST" }), env)).status,
    403,
  );
});
