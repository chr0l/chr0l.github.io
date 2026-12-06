# chr0l.github.io

Personal portfolio and writeups site for chr0l — offensive security research: red teaming, reverse engineering, privacy engineering, and applied cryptography.

Built with Vue 3, Vite, and Tailwind CSS.

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Writeups

New writeups live under `src/writeups/`, with their listing metadata in `src/data/writeups.js` and routes registered in `src/router/index.js`.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the site with Vite and deploys `dist/` to GitHub Pages via `actions/deploy-pages`.

For this to take effect, the repository's **Settings → Pages → Build and deployment → Source** must be set to **GitHub Actions** (not "Deploy from a branch").
