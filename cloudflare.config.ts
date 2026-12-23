import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "quark-owl-landing",
    compatibilityDate: "2026-09-01",
    entrypoint: "./worker.js",
    domains: ["quarkowl.fyi"],
    workersDev: false,
    assets: {
      notFoundHandling: "404-page",
      runWorkerFirst: ["/api/contact"],
    },
    env: {
      ASSETS: bindings.assets(),
      EMAIL: bindings.sendEmail(),
      TURNSTILE_SITE_KEY: bindings.secret(),
      TURNSTILE_SECRET: bindings.secret(),
      CONTACT_FROM: bindings.secret(),
      CONTACT_TO: bindings.secret(),
    },
  },
});
