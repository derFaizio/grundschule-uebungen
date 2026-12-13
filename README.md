# Grundschule Übungen

A responsive React single-page learning app for Klasse 3–4. It includes Deutsch, English and Mathe placeholder exercise pages, plus stars, streaks and badges stored locally in the browser.

## Development

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
```

The static site is written to `dist/`.

## Test it like S3

Serve the production files without rewrites:

```sh
python3 -m http.server 4173 --directory dist
```

Open `http://localhost:4173/#/mathe/einmaleins` and refresh it. Hash routes keep deep links entirely client-side, so S3 does not need redirect rules.

## Deploy to an S3 website bucket

1. Enable S3 static website hosting and set `index.html` as the index document.
2. Make the bucket's objects publicly readable (or use your organisation's required CloudFront architecture if private access is needed).
3. Upload the build:

```sh
aws s3 sync dist/ s3://YOUR-BUCKET --delete
```

Vite uses relative asset URLs (`base: './'`), so the output works from the bucket root or a prefix folder. No backend, API, database or server rewrite rules are required. Progress is saved per browser origin under `grundschule-uebungen:v1` in `localStorage`.

Changing the bucket/domain changes the storage origin and therefore starts a separate progress store. S3 website endpoints are HTTP-only; CloudFront is optional but required if HTTPS or a custom HTTPS domain is needed.

## GitHub Codespaces

Open the repository in Codespaces from **Code → Codespaces → Create codespace**. The dev container uses Node.js 24, installs locked dependencies, and verifies a production build automatically after creation.

After the container is ready:

```sh
npm run dev
```

Codespaces forwards the Vite port (5173) and provides a browser URL. Both the development server and production preview bind to `0.0.0.0` so they are reachable through port forwarding.

To verify or rebuild manually:

```sh
npm run build
npm run lint
```

## Deploy to GitHub Pages

The repository includes `.github/workflows/deploy-pages.yml`. It builds the app and deploys `dist/` automatically when `main` is updated, and can also be run manually from the Actions tab.

1. Push this repository to GitHub, with the production branch named `main`.
2. In the repository, open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. Push to `main` or manually run **Deploy to GitHub Pages**.

Vite's `base: './'` and the app's hash routes support both user/organization Pages (`https://USER.github.io/`) and project Pages (`https://USER.github.io/REPOSITORY/`) without repository-specific configuration or redirect rules. Progress remains stored per Pages origin in `localStorage`; moving to another URL creates a separate progress store.
