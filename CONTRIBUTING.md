# Contributing to the Fashion Frontend

## Branch workflow

Never commit directly to `main`. Every change goes through a feature branch and a pull request.

```powershell
git switch main
git pull
git switch -c feat/product-catalog
```

Branch names:

- `feat/<short-name>` — new feature or page
- `fix/<short-name>` — bug fix
- `chore/<short-name>` — tooling, CI, dependencies, docs
- `refactor/<short-name>` — code cleanup with no behavior change

When a feature also needs backend changes, use the same branch name in both repos and link the two pull requests.

## Commit messages

Use conventional commits, one logical change per commit:

- `feat(frontend): add product catalog page`
- `fix(frontend): keep cart badge in sync after quantity change`
- `chore(frontend): add CI workflow`
- `docs(frontend): update Core.md`

## Before you push

```powershell
npm run lint
npm run build
```

Both must pass. If you add a new library or env variable, document it in `Core.md`.

## Pull requests

- Keep PRs small and focused on one screen or feature.
- Fill in the PR template: what changed, why, how it was tested, screenshots for UI changes.
- Wait for the CI check to pass before merging.
- Delete the branch after merging.

## Code rules

- Tailwind utility classes only; no new component `.css` files.
- Custom global CSS goes inside `@layer base` in `src/index.css`.
- Use `getApiErrorMessage(error, fallback)` for API errors so 429 and backend messages are shown correctly.
- Use `useAuth()` for auth state; never read `localStorage` directly in pages.
- API base URL comes from `VITE_API_BASE_URL` (default `http://localhost:8080/api`). Do not hardcode URLs.
- Never commit `.env` files or secrets. Document required variables in `.env.example`.

## Two-repo rule

If a change needs a different API response or a new endpoint:

1. Make the backend change first and merge it.
2. Update `API_DOCUMENTATION.md` in the backend repo.
3. Then update the frontend types and API calls.
