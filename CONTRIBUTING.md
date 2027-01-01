# Contributing to SmartBee

Thanks for helping out! This guide covers how to get the project running and what a good pull request looks like.

## Ways to help

- Report bugs or suggest features with the [issue templates](../../issues/new/choose)
- Pick up an issue labelled `good first issue` or `help wanted`. Comment on it first, so nobody else starts the same work
- Improve docs, tests or accessibility

If you plan a larger change, open an issue first so we can agree on the approach before you write the code.

## Local setup

You need Node.js 18+ and a PostgreSQL database (local Postgres or a free [Neon](https://neon.tech) project).

```bash
# API: http://localhost:3000 (docs at /api/docs)
cd api
npm ci
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npm run migrate
npm run dev
```

```bash
# Web: http://localhost:5173
cd web
npm ci
cp .env.example .env
npm run dev
```

```bash
# Mobile (Expo)
cd app
npm ci
npx expo start
```

Never commit a real `.env` file, database URL or API key. Only `.env.example` templates belong in the repo.

## Branches and commits

Branch from `main` and name the branch `<type>/<short-topic>` in lowercase kebab-case:

| Type | Use for |
| --- | --- |
| `feat/` | a new feature |
| `fix/` | a bug fix |
| `change/` | changing existing behaviour or content |
| `refactor/` | restructuring with no behaviour change |
| `docs/` | documentation only |
| `style/` | visual or CSS-only changes |
| `chore/` | tooling, config, dependencies |
| `test/` | tests only |

Start commit messages with the same type, for example `fix: show inline error when login fails`.

## Before you open a pull request

Run the checks for the part you changed:

```bash
cd api && npm test          # needs DATABASE_URL pointing at a test database
```

```bash
cd web && npm run build && npx playwright test
```

```bash
cd app && npm run lint
```

Then:

- Keep the PR focused on one change and explain what changed and why
- Add or update tests where it makes sense, especially for the API
- Include screenshots for UI changes
- Follow the style of the code around your change

CI runs on every pull request and must pass before merging.

After your first pull request is merged, your name is added to [CONTRIBUTORS.md](CONTRIBUTORS.md).

## Code of Conduct

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).
