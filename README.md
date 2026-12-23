# QuarkOwl

The public website is static HTML, CSS, JavaScript and local assets in `site/`. It has no build step or client framework. Cloudflare serves those files directly. Only `/api/contact` needs Worker code for Turnstile verification and email delivery. A static-only file upload cannot process submissions.

## Preview

Use Node 24, as specified in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the local address printed by the Cloudflare CLI. Local previews disable delivery and do not render a test CAPTCHA. Only [quarkowl.fyi](https://quarkowl.fyi/) accepts contact requests.

`npm run check` runs the Node tests and a Cloudflare deployment dry run. GitHub Actions runs those checks on pushes and pull requests. Deployments are explicit.

## Production

Use `npx cf auth login` if needed, then confirm the correct account with `npx cf auth whoami`. The project uses Cloudflare CLI configuration in `cloudflare.config.ts` and serves the `site/` directory specified in `wrangler.config.ts`. Deploy an update with `npm run deploy`. The production hostname is configured in the Worker domains list. The workers.dev URL is disabled.

The contact endpoint requires four Cloudflare secrets. To set up a new environment or rotate them, create a private JSON file outside `site/` and version control, such as `.env.production.json` at the project root. Use the managed Turnstile widget for quarkowl.fyi and the verified [Email Service](https://developers.cloudflare.com/email-service/get-started/send-emails/) destination. The sending domain is notify.quarkowl.fyi. Only the public widget key is returned to browsers.

```json
{
  "TURNSTILE_SITE_KEY": "widget site key",
  "TURNSTILE_SECRET": "widget secret key",
  "CONTACT_FROM": "sender address on your verified sending domain",
  "CONTACT_TO": "verified destination inbox"
}
```

## Deploy with new secrets

```sh
npm run deploy -- --secrets-file .env.production.json
```

Check HTTPS, the canonical links, the 404 response and the live form after deployment. For a domain change, also update the allowed hostname in the Worker, the Turnstile widget, metadata, sitemap, robots.txt and tests. Roll back via Cloudflare deployment history.

## Contact handling

The form posts JSON to the same origin. The Worker caps request size, validates the fields, verifies Turnstile with the expected action and hostname, then calls the [Cloudflare email binding](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/). The visitor supplies only the reply address. The recipient and sender stay server-side. There is no submission database, analytics script or Google Forms request. Protect dashboard and inbox access. Earlier revisions of this repository contain legacy public contact details.

## Design assets

The original QuarkOwl logo is unchanged. The three mathematical forms are pre-rendered particle graphics. Original SVG diagrams illustrate each project. Technology marks are from Simple Icons and belong to their respective owners. Geist and IBM Plex Mono are self-hosted with their licences in `site/assets/fonts/`.

### Selected work

The project cards show an illustration by default and reveal a real project image on hover or keyboard focus. Tap or click the image for the full gallery. Arrow keys switch images and Escape closes it. Product screenshots and project graphics are bundled locally in `site/assets/work/`.

- [Zhiva medical viewer](https://zhiva.org/products/2021/06/medical-image-viewer) — lung segmentation example.
- [Sargent-Disc CrewStart](https://www.digitalproductionoffice.com/products-services/crewstart/features/) — document templates and field mapping.
- [Farm Animal Tracking](https://github.com/burnpiro/erdem.pl/blob/master/content/pages/images/fat-tracking.png) — camera frame with labelled pig tracking boxes.
- [UASupport](https://github.com/burnpiro/uasupport) — the accommodation map in the project README.

Confirm publication rights for the screenshots before going live. The hero defaults to Wave Ring. The site-wide animated curves and points of light run on a local canvas. The hero pause control stops both the canvas and the glow behind Wave Ring. Motion also stops in background tabs and respects the system’s reduced motion preference.
