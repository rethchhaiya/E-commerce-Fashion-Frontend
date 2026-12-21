# Fashion Frontend — Notes for Developers and AI Agents

This file explains the frontend in simple English so anyone can pick up the work quickly.

## What this app is

This is the customer-facing website for the FashionShop e-commerce project.
The backend lives in the folder next to this one: `../E-commerce-Backend`.

## Technology

- React 19 + TypeScript
- Vite 8 (dev server and build tool)
- Tailwind CSS v4 (all styling is done with Tailwind classes)
- React Router 7 (page routing)
- TanStack Query (server state and form mutations)
- axios (calls the backend API)
- react-hook-form + zod (form handling and validation)
- lucide-react (icons)
- oxlint (code checker)

## How to run it

```powershell
cd E-commerce-Frontend
npm install
npm run dev      # open http://localhost:5173
npm run lint     # check code
npm run build    # type-check + production build
```

The backend must be running at `http://localhost:8080` (start it with Docker in `../E-commerce-Backend`).

The API address is set with `VITE_API_BASE_URL`. Default is `http://localhost:8080/api`.
This value is baked in at build time, so rebuild the frontend if you change it.

## Pages that exist today

| Route | File | What it does |
|---|---|---|
| `/` | `src/pages/HomePage.tsx` | Landing page with hero, hardcoded featured products (cards link to `/product`), static layout |
| `/login` | `src/pages/LoginPage.tsx` | Email + password form, calls backend login, then goes to `/` |
| `/register` | `src/pages/RegisterPage.tsx` | Name, email, phone, password + confirm form, creates account, signs user in, then goes to `/` |
| `/product` | `src/pages/ProductDetailPage.tsx` | Product detail page: image, title, rating, price, description, size picker, quantity stepper, Order button |

## How login works

1. The user submits email and password.
2. The app calls `POST /api/auth/login`. The backend returns a JWT token.
3. The token is saved in `localStorage` under `fashion-shop-token`.
4. The app calls `GET /api/customer/me` to load the user profile.
5. The profile is saved in `localStorage` under `fashion-shop-user`.
6. The Navbar now shows the user's name and a "Sign out" button.

Register works the same way, except `POST /api/auth/register` returns both the customer and the token in one response.

Signing out only deletes the two values from `localStorage`. The backend token still exists until it expires (JWT tokens last 60 minutes).

## Important files

- `src/api/http.ts` — shared axios client. It adds the saved token to every request as `Authorization: Bearer ...`.
- `src/api/auth.ts` — login and register API calls.
- `src/context/AuthProvider.tsx` — holds the logged-in user and login/register/logout functions.
- `src/context/auth-context.ts` — the React context and `useAuth()` hook.
- `src/lib/api-error.ts` — turns backend errors into readable text. It also handles `429 Too Many Requests` and reads the `Retry-After` header to tell the user how many seconds to wait.
- `src/components/Navbar.tsx`, `Footer.tsx` — shared home layout pieces.
- `src/features/catalog/data/product.ts` — one product object (`productDetail`) that the product page reads. Replace `image` there with the real photo path.
- `src/features/catalog/components/` — product page pieces: `Header.tsx`, `Footer.tsx`, `ProductImage.tsx`, `ProductInfo.tsx`, `SizeSelector.tsx`, `QuantityStepper.tsx`.
- `public/images/products/tailored-wool-coat.svg` — placeholder product image. Swap the file or update `image` in the product object.
- `src/index.css` — imports Tailwind, defines the fonts, sets base styles. Fonts: Libre Baskerville (`font-serif`) for logo and product title, Alata (`font-sans`) for everything else; loaded from Google Fonts in `index.html`.

## Styling rules

- Use Tailwind classes only. Do not add new `.css` files for components.
- Tailwind v4 has a flexible spacing scale. Use classes like `h-4.25`, `px-5.5`, `gap-6.25` instead of `h-[17px]`, `px-[22px]`. The editor warns when an arbitrary value can be written in the short form.
- Custom global CSS belongs inside `@layer base { ... }` in `src/index.css`. Styles outside a layer will override Tailwind classes (this once made a button's text invisible).
- The visual style is black, white, and light grey, with serif headings.

## Backend things worth knowing

- Only `/api/auth/login` and `/api/auth/register` work without a token. Most other endpoints need `Authorization: Bearer <token>`.
- The backend has rate limits: login 5 requests per minute, register 3 per minute. A blocked request returns `429` with a `Retry-After` header.
- Backend errors look like `{ "status": 404, "error": "Not found", "message": "..." }`. Always show the `message` to the user.
- The backend allows CORS from `http://localhost:5173` and `http://localhost:3000`.

## Docker

The folder has a `Dockerfile` (multi-stage build with Node, then nginx), `nginx.conf` (serves the build and supports React Router refresh), and `.dockerignore`.

```powershell
docker build -t fashion-frontend .
docker run -d -p 3000:80 fashion-frontend
```

Do not use `docker compose down -v` anywhere in this project — it would delete the database volume.

## What has been done

- [x] Base layout: Navbar, Footer, HomePage
- [x] Tailwind v4 classes everywhere (no component CSS files)
- [x] Sign in / Create account pages with validation and error messages
- [x] Login state saved across page refresh
- [x] Navbar shows sign-in button or user name + sign out
- [x] 429 handling with wait time
- [x] Docker build for the frontend
- [x] Product detail page (`/product`) with header/footer, size selector, quantity stepper and mobile menu

## What to build next

- [ ] Real product list from the API (`GET /api/product` and `GET /api/product-variants`) instead of hardcoded products
- [ ] Wire the "Order" button on the product page to the cart API
- [ ] Shopping bag / cart page (`POST /api/cart-items`) — needs login
- [ ] Checkout page: choose address, create order (`POST /api/order`)
- [ ] Address book page (list, add, edit, default address)
- [ ] Order history page (`GET /api/order`)
- [ ] Profile page (`GET /api/customer/me`, `PUT /api/customer/me`)
- [ ] Protect pages that need login and redirect to `/login`
- [ ] Handle expired tokens: on `401`, sign out and send user to `/login`
- [ ] Admin pages for products, variants, categories, inventory, orders, shipments
- [ ] PayWay payment flow in the checkout
- [ ] Search and category filtering on the home/catalog page

## Before you commit

- **Do not commit automatically.** The user tests changes first, then explicitly asks for a commit.
- Work on a feature branch and leave changes uncommitted until the user approves.
- Run `npm run lint` and `npm run build` before reporting the change as ready.
- Write a clear commit message when asked, for example `feat(frontend): add product catalog page`.
- Do not commit `.env` files.
