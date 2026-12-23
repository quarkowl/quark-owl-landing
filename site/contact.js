const form = document.querySelector("#contact form");
const send = form.querySelector("button");
const notice = form.querySelector('[role="status"]');
const widget = document.querySelector("#challenge");
let token = "",
  sending = false,
  widgetId;
function report(message) {
  notice.textContent = message;
}
function invalidate() {
  token = "";
  send.disabled = true;
}
async function init() {
  try {
    const config = await fetch("/api/contact");
    if (!config.ok) throw Error();
    const { siteKey, preview } = await config.json();
    if (preview) report("Local preview. No email will be sent.");
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    widgetId = window.turnstile.render(widget, {
      sitekey: siteKey,
      theme: "dark",
      size: widget.clientWidth < 300 ? "compact" : "flexible",
      action: "contact",
      callback(value) {
        token = value;
        send.disabled = sending;
      },
      "expired-callback": invalidate,
      "error-callback"() {
        invalidate();
        report("Spam check unavailable. Refresh the page to retry.");
      },
    });
  } catch {
    report("The form is unavailable. Please try again later.");
  }
}
// Avoid third-party requests until the contact section is near the viewport.
const observer = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      init();
    }
  },
  { rootMargin: "400px" },
);
observer.observe(form);
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending || !token) return;
  sending = true;
  send.disabled = true;
  report("Checking your message…");
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...Object.fromEntries(new FormData(form)),
        token,
      }),
    });
    const result = await response.json();
    if (result.preview) report("Preview check passed. No email was sent.");
    else if (response.ok && result.ok) {
      report("Thanks for getting in touch. Your message has been sent.");
      form.reset();
    } else if (response.status === 403)
      report("Spam check expired. Please verify again.");
    else if (response.status === 400)
      report("Check your name, email and message, then try again.");
    else throw Error();
  } catch {
    report("We couldn’t confirm delivery. Please try again later.");
  } finally {
    sending = false;
    invalidate();
    window.turnstile.reset(widgetId);
  }
});
