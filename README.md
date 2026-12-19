# Rokonet Admin

Admin dashboard for Rokonet (Next.js 16, React 19, Tailwind 4). Sign-in is Google-only via Firebase Auth; admin tokens live in httpOnly cookies set by the Next API proxy.

```bash
cp .env.example .env.local   # fill in the Firebase web-app keys
npm install
npm run dev                  # http://localhost:3000
npm run typecheck && npm run lint && npm test
npm run build
```

Deployed to Netlify (`netlify.toml`). UI started from the TailAdmin template (MIT, see `LICENSE`).
