# QuarkOwl

The public website is static HTML, CSS, JavaScript and local assets in `site/`. It has no build step or client framework. Cloudflare serves those files directly. Only `/api/contact` needs Worker code for Turnstile verification and email delivery. A static-only file upload cannot process submissions.

## Preview

Use Node 24, as specified in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the local address printed by Wrangler. On localhost or 127.0.0.1 the form uses [Cloudflare's test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/). It calls Siteverify and confirms a preview check without sending mail. The widget needs internet access. Test keys cannot deliver email.

`npm run check` runs the Node tests and a Wrangler deployment dry run. GitHub Actions runs these checks on pushes and pull requests. No push publishes the site.

## Configure Cloudflare

1. Sign in to the target account with `npx wrangler login` and check the account using `npx wrangler whoami`. Confirm that the Worker name in `wrangler.jsonc` is available or belongs to this site.
2. In [Email Service](https://developers.cloudflare.com/email-service/get-started/send-emails/), onboard a sending domain. A dedicated sending subdomain is useful when the main domain already handles corporate mail. Review DNS changes and preserve existing mail records. Add the notification inbox as a destination address and complete its email verification. Free sending is limited to verified destinations.
3. Create a [managed Turnstile widget](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/) for quarkowl.com and each actual serving hostname. Include the staging Worker hostname if testing there. No local hostname is needed.
4. Create a private JSON file outside `site/` and outside version control, such as `.env.production.json` in this repository root. Set the four values below. Only the public site key is returned to browsers.

```json
{
  "TURNSTILE_SITE_KEY": "widget site key",
  "TURNSTILE_SECRET": "widget secret key",
  "CONTACT_FROM": "sender address on your verified sending domain",
  "CONTACT_TO": "verified destination inbox"
}
```

## Publish when approved

```sh
npm run deploy -- --secrets-file .env.production.json
```

This runs checks and deploys the assets, Worker and secrets together. The site has no domain routes configured in source. Confirm the preview on the Worker hostname before attaching the production domain. Use one authorised test message to check delivery and Reply-To. Check the privacy notice, legal terms and retention commitments with the company before launch.

When ready, attach quarkowl.com as a Worker custom domain and confirm HTTPS, redirects, contact delivery and the 404 page. Keep the previous host and a record of its DNS settings until cutover is verified. Roll back a Worker release via the deployment history or restore prior DNS for the old host.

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
