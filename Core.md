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
| `/` | `src/pages/HomePage.tsx` | Landing page with hero and featured products from `GET /api/product` (cards link to `/product/:id`) |
| `/login` | `src/pages/LoginPage.tsx` | Email + password form, calls backend login, then returns to the previous page (or `/`) |
| `/register` | `src/pages/RegisterPage.tsx` | Name, email, phone, password + confirm form, creates account, signs user in, then returns to the previous page (or `/`) |
| `/product/:productId` | `src/pages/ProductDetailPage.tsx` | Product detail loaded from the API: product, variants (size/price/stock), reviews, fallback image when `imageUrl` is null |
| `/cart` | `src/features/cart/CartDrawer.tsx` | Slide-in bag drawer (also opened from the bag icons): Bag and Wishlist tabs, size/quantity editing, sold-out handling and totals |
| `/admin` | `src/features/admin/layouts/AdminLayout.tsx` | Admin dashboard shell (sidebar + content). `/admin/overview` shows live metrics, recent orders and inventory; `/admin/products` shows catalog CRUD; `/admin/variants` shows variant CRUD with cost; `/admin/inventory` shows the stock movement ledger with restock; `/admin/orders` shows orders with a detail panel; `/admin/order-items` shows line items with CRUD; the remaining admin routes are placeholders |

## How login works

1. The user submits email and password.
2. The app calls `POST /api/auth/login`. The backend returns a JWT token.
3. The token is saved in `localStorage` under `fashion-shop-token`.
4. The app calls `GET /api/customer/me` to load the user profile.
5. The profile is saved in `localStorage` under `fashion-shop-user`.
6. The Navbar now shows the user's name and a "Sign out" button.

Register works the same way, except `POST /api/auth/register` returns both the customer and the token in one response.

Signing out only deletes the two values from `localStorage`. The backend token still exists until it expires (JWT tokens last 60 minutes).

If a request returns `401` while a token was sent, `http.ts` clears the stored session, notifies `AuthProvider` (which signs the user out in React state), and retries the request once without `Authorization`. Public endpoints therefore keep working with a stale token, while protected pages fall back to `/login`. Login and register requests never send the saved token and their `401` responses are normal credential errors.

## Important files

- `src/api/http.ts` — shared axios client. It adds the saved token as `Authorization: Bearer ...` (except `/auth/login` and `/auth/register`); on a `401` with a token it clears the session, emits an unauthorized event and retries once without the token.
- `src/lib/session.ts` — localStorage keys, `clearStoredSession()` and the unauthorized event name.
- `src/api/auth.ts` — login and register API calls.
- `src/context/AuthProvider.tsx` — holds the logged-in user and login/register/logout functions; listens for unauthorized events.
- `src/context/auth-context.ts` — the React context and `useAuth()` hook.
- `src/lib/api-error.ts` — turns backend errors into readable text. It also handles `429 Too Many Requests` and reads the `Retry-After` header to tell the user how many seconds to wait.
- `src/components/Navbar.tsx`, `Footer.tsx` — shared home layout pieces.
- `src/features/catalog/api/products.ts` — API calls for products, product variants and reviews.
- `src/features/cart/api/cart.ts` — cart API calls and `addVariantToBag`, which finds or creates the active cart, then adds or updates the cart item.
- `src/features/cart/CartDrawer.tsx` — the slide-in bag drawer (tabs, item rows, totals, checkout placeholder).
- `src/features/cart/CartDrawerProvider.tsx`, `cart-drawer-context.ts` (`useCartDrawer`) and `hooks/useBag.ts` — drawer open/close state, the shared bag query and the header badge count.
- `src/features/cart/wishlist.ts` + `components/BagItemRow.tsx`, `components/WishlistRow.tsx` — localStorage wishlist helpers and the drawer item rows.
- `src/components/ScrollToTop.tsx` + `src/lib/scroll-to-top.ts` — resets scroll after navigation (skips the drawer and back/forward).
- `src/features/cart/types/cart.ts` — TypeScript shapes matching the backend cart and cart item responses.
- `src/features/admin/admin-nav.ts` — admin menu items (label, route, lucide icon).
- `src/features/admin/components/AdminSidebar.tsx` — fixed admin sidebar (becomes a slide-out drawer under `md`).
- `src/features/admin/components/AdminGuard.tsx` — blocks `/admin` for signed-out users (→ `/login`) and non-ADMIN users (→ `/`).
- `src/features/admin/layouts/AdminLayout.tsx` — admin shell: sidebar, mobile menu button and `<Outlet />`.
- `src/features/admin/api/overview.ts` + `hooks/useAdminOverview.ts` + `types/admin.ts` — dashboard data: fetch orders/products/customers/variants and aggregate metrics, recent orders and inventory.
- `src/pages/admin/OverviewPage.tsx` — Overview dashboard UI (stat cards, recent orders table, inventory).
- `src/features/admin/api/products.ts` + `hooks/useAdminProducts.ts` — admin products data: fetch products/categories/variants, derive price/stock/status/stats, create/update/delete products (`POST/PUT/DELETE /api/product`) and upload images (`POST /api/product/{id}/image` as multipart `file`).
- `src/features/admin/components/ProductFormModal.tsx` — add/edit product dialog (name, category, description, product image file picker with preview, discount %, active). Validates image type and the 5 MB limit in the browser.
- `src/features/admin/components/DeleteProductDialog.tsx` — delete confirmation dialog.
- `src/pages/admin/ProductsPage.tsx` — admin Products page: stat cards, All/In Stock/Low Stock filters, search, product table and CRUD dialogs.
- `src/features/admin/constants.ts` — shared admin constants (`LOW_STOCK_THRESHOLD = 5`).
- `src/features/admin/api/variants.ts` + `hooks/useAdminVariants.ts` — loads variants with cost from the admin-only `GET /api/product-variants/admin` and derives Total/Active/Low Stock counts.
- `src/pages/admin/VariantsPage.tsx` — admin Product Variants page: stat cards, All/Active/Inactive/Low Stock filters, SKU/variant-name search and table (Add/Edit are placeholders for now).
- `src/features/admin/api/order-items.ts` + `hooks/useAdminOrderItems.ts` — loads `GET /api/order-items` plus `/api/order`, `/api/product-variants/admin` and `/api/product`, joins each line item with its variant/product/order to derive SKU, product name, image, product discount and order status, computes stats, and wraps create/update/delete (`POST/PUT/DELETE /api/order-items`).
- `src/features/admin/components/OrderItemFormModal.tsx` — add/edit line item dialog (order, variant, quantity) with stock/price hint and validation.
- `src/features/admin/components/DeleteOrderItemDialog.tsx` — delete confirmation dialog.
- `src/pages/admin/OrderItemsPage.tsx` — admin Order Items page: Line Items / Units Sold / Gross Total stat cards, All/Paid/Shipped/Pending tabs, combined search by order ID / variant SKU or ID / product or variant name, responsive table with thumbnails, discount and status badges, edit/delete actions, and client-side pagination (5 rows per page, resets on filter/search).
- `src/pages/admin/AdminSectionPage.tsx` — placeholder for admin sections that are not built yet.
- `src/features/catalog/types/catalog.ts` — TypeScript shapes matching the backend responses (`Product`, `ProductVariant`, `Review`, `Category`).
- `src/features/catalog/constants.ts` — `PRODUCT_IMAGE_PLACEHOLDER` used when a product has no `imageUrl`.
- `src/features/catalog/components/` — product page pieces: `Header.tsx`, `Footer.tsx`, `ProductImage.tsx`, `ProductInfo.tsx`, `SizeSelector.tsx`, `QuantityStepper.tsx`.
- `src/lib/format-price.ts` — shared USD price formatter.
- `public/images/products/tailored-wool-coat.svg` — placeholder product image (used when `imageUrl` is missing).
- `src/index.css` — imports Tailwind, defines the fonts, sets base styles. Fonts: Libre Baskerville (`font-serif`) for logo and product title, Alata (`font-sans`) for everything else; loaded from Google Fonts in `index.html`.

## How product data works now

- Home page calls `GET /api/product?active=true` and `GET /api/product-variants`, then shows each product card with its lowest active variant price. Products with no variants show "No price yet".
- Product page calls `GET /api/product/{id}` first; if the product is inactive or missing, it shows "This product is no longer available." or the backend "not found" message and skips the variant and review calls. For active products it then calls `GET /api/product-variants` (filtered in the browser by `productId` and `isActive`) and `GET /api/reviews?productId={id}`.
- Catalog queries (`HomePage` and `ProductDetailPage`) keep their data fresh for 60 seconds (`CATALOG_STALE_TIME_MS`) so page navigation does not burn the backend's 60 requests/minute rate limit.
- The product page selects the first in-stock variant by default. Selecting another variant updates the price; out-of-stock variants are disabled.
- Backend products now return `discountPercentage` (0–100). The admin Products page shows it as a red discount badge and lets admins edit it; the storefront Home/product pages do not render discounts yet.
- Products with `imageUrl: null` fall back to the local placeholder image; the user said that is fine for now.
- Product images are uploaded from the admin product form: the chosen file is sent to `POST /api/product/{id}/image` as `multipart/form-data` (`file` part) after the product is created/updated. The backend uploads it to Cloudinary and stores the returned secure URL as `imageUrl`, which the storefront uses directly. The form previews the selected file locally; when editing an existing product it keeps the current `imageUrl` unless a new file is uploaded.
- Reviews are empty in the current database, so the page shows "No reviews yet" until real reviews exist.

## How adding to bag works

- The "Order" button on the product page adds the selected variant and quantity to the signed-in customer's bag.
- If the user is not signed in, the button sends them to `/login` with the product page saved as the return path. Login and register send them back there afterwards.
- `addVariantToBag` calls `GET /api/cart` and picks the newest cart whose `convertedOrderId` is `null`; if there is none, it creates one with `POST /api/cart { customerId }`.
- It then calls `GET /api/cart-items?cartId=` to find the variant. New variants are added with `POST /api/cart-items { cartId, variantId, quantity }`; an existing variant is updated with `PUT /api/cart-items/{id}` using the summed quantity, because the backend does not allow the same variant twice in one cart (it returns `409`).
- The backend does not check or reserve stock for cart items. Stock is checked when the cart is converted to an order, so the product page still limits the quantity to the selected variant's stock.
- On success the page shows "Added to bag."; changing the variant or quantity clears the message.
- If the backend answers `401` (for example an expired token), the app signs the user out and sends them to `/login`.

## How the cart drawer works

- The bag icons in `Navbar` and the product `Header` call `useCartDrawer().open`, which goes to `/cart` while saving the current page as `backgroundLocation`, so the drawer slides in over the page you were on. Visiting `/cart` directly opens it over the home page.
- Closing (×, overlay or Esc) returns to the previous page, or to `/` when `/cart` was opened directly. Page scroll is locked while the drawer is open.
- Bag data comes from one shared query (`useBag`, key `['bag', customerId]`), so the header badge and the drawer always agree. Each cart item is matched with its variant and product to show image, name, SKU, color (first part of `variantName`, e.g. "Black / Medium"), price and stock.
- Changing size or quantity uses `PUT /api/cart-items/{id}`; removing uses `DELETE`. Every mutation invalidates `['bag']`, and so does adding to bag from the product page, so the drawer and badge update without a refresh.
- An item is sold out when its variant or product is missing/inactive or its stock is 0. It is faded and labelled, its dropdowns are disabled, and it is left out of the amount to pay. Checkout is disabled when no available items remain.
- Wishlist is client-side only (`localStorage['fashion-shop-wishlist']`) because the backend has no wishlist endpoint. "Move to wishlist" removes the bag item and saves it; the Wishlist tab can move it back to the bag.
- The backend has no discount or delivery fields for the cart, so an item shows only its final price (the struck price/discount appears if an original price exists) and delivery is shown as Free. The Checkout button is a placeholder until the checkout page exists.

## How the admin dashboard works

- `/admin` renders the admin layout and redirects to `/admin/overview`. `/admin/products`, `/admin/variants`, `/admin/inventory`, `/admin/orders` and `/admin/order-items` are built; `payments` and `customers` are still placeholders.
- `AdminGuard` protects every admin route: signed-out users go to `/login` (and return afterwards), while signed-in non-ADMIN users are sent to `/`.
- The sidebar is fixed at 200px on desktop and becomes a slide-out drawer (menu button, overlay, Esc) on small screens. "← Storefront" returns to the shop.
- After login, ADMIN users land on `/admin` and customers on `/`.
- `OverviewPage` loads real data through `useAdminOverview` (`GET /api/order`, `/api/product`, `/api/customer`, `/api/product-variants`). Revenue sums paid/shipped/delivered orders; month-over-month notes compare with the previous month. Recent Orders shows the 5 newest orders, and Inventory sums variant stock per product (lowest stock first). It has loading skeletons, an error + retry state and empty states.
- `ProductsPage` loads products, categories and variants through `useAdminProducts`. It shows Total Products, Discounted and Low Stock stats (low stock = 5 or fewer active-variant units), filter tabs (All / In Stock / Low Stock), search, and a table with product image, category, lowest active-variant price, discount badge, stock, status and actions.
- The Add Product button opens a validated form modal (`react-hook-form` + `zod`) for name, category, description, image file, discount percentage and active flag. The pencil opens the same modal prefilled; the trash icon opens a delete confirmation. Saves/deletes call the existing admin product endpoints and invalidate admin, overview and catalog queries. When a file is chosen, the form saves the product first, then uploads the file to `POST /api/product/{id}/image` (Cloudinary via backend). Errors saving the product show in the dialog; if saving succeeds but the image upload fails, the dialog closes and a dismissible error banner appears on the page. Selected images must be `image/*` and at most 5 MB.
- Overview inventory cards show stock only (no discount badge).
- `VariantsPage` loads variants through `useAdminVariants` from `GET /api/product-variants/admin` (ADMIN token, includes cost) plus products from `GET /api/product`. It shows Total Variants, Active and Low Stock stats; filter tabs All / Active / Inactive / Low Stock; search by SKU or variant name; and a table with SKU, variant name, price and cost (`$0.00`), stock (red at 5 or fewer), status badge, created date (`22 Dec 2026`) and edit/delete actions.
- The Add Variant button opens a validated form modal (`react-hook-form` + `zod`) for product, SKU, variant name, price, cost, stock quantity and active flag (create uses `POST /api/product-variants`, edit uses `PUT /api/product-variants/{id}`). The trash icon opens a delete confirmation (`DELETE /api/product-variants/{id}`). Saves/deletes invalidate the admin, catalog and overview queries and show backend errors in the dialog (e.g. duplicate SKU `409`).
- `InventoryPage` loads the stock ledger through `useAdminInventory` (`GET /api/inventory`, `/api/product-variants/admin`, `/api/customer`), mapping `variantId` to SKU and `createdBy` to customer name. It shows Total Units, Low Stock (1–5 units) and Out of Stock (0) cards; filter tabs All / Restock / Order / Adjustment (`sale` rows show as "Order"); search by variant SKU/ID, order ID or user. The table lists variant, signed change quantity (negative crimson, positive `+`), reason badge, order ID (`—` when null), creator, note and `YYYY-MM-DD HH:mm` timestamp. "+ Restock" opens a validated modal (variant, units, note) that posts `POST /api/inventory/adjustments` with reason `restock`, refreshes the ledger and stock-related queries, and shows backend errors (e.g. insufficient stock `409`).
- `OrdersPage` loads orders through `useAdminOrders` (`GET /api/order`, newest first). It shows Total Orders, Pending and Stock Applied (paid/shipped/delivered) cards; filter tabs All / Paid / Shipped / Pending; and search by customer name or shipping city. The left table lists customer, status badge (Paid/Shipped light gray fill, Pending outlined), total, stock applied (Yes/No) and created date; clicking a row (or pressing Enter/Space) selects it, with the first visible row selected by default. The right detail panel shows status, customer, address ID (`ADDR-{shippingAddressId}` or `—`), recipient, phone, address line, city, province, subtotal, red discount, total, stock applied and created/updated timestamps. The "+ New Order" button is not wired yet.
- `OrderItemsPage` loads real line items through `useAdminOrderItems` (`GET /api/order-items`, `/api/order`, `/api/product-variants/admin`, `/api/product`). Stats show line item count, total units and gross total (sum of quantity × unit price). Filter tabs All / Paid / Shipped / Pending match the parent order's status, and search matches order ID (`#1048` or `1048`), variant SKU or numeric ID, and product/variant name. The discount column shows the product's current `discountPercentage` as a red badge (or `—`); line totals use the stored unit price snapshot. "+ Add Item" opens a validated modal (order, variant, quantity) that posts `POST /api/order-items`; editing opens the same modal prefilled (`PUT /api/order-items/{id}`), and deleting opens a confirmation (`DELETE /api/order-items/{id}`). Backend errors (e.g. duplicate variant in order `409`, insufficient stock `409`) appear in the dialog. Mutations refresh order-items, orders, overview, inventory, variants, products and catalog queries. The table is paginated client-side to 5 line items per page with numbered pages, Previous/Next buttons and a "Showing X–Y of Z" footer; changing the filter tab or search resets to page 1, and the current page is clamped when items are deleted.

## Styling rules

- Use Tailwind classes only. Do not add new `.css` files for components.
- Tailwind v4 has a flexible spacing scale. Use classes like `h-4.25`, `px-5.5`, `gap-6.25` instead of `h-[17px]`, `px-[22px]`. The editor warns when an arbitrary value can be written in the short form.
- Custom global CSS belongs inside `@layer base { ... }` in `src/index.css`. Styles outside a layer will override Tailwind classes (this once made a button's text invisible).
- The visual style is black, white, and light grey, with serif headings.

## Backend things worth knowing

- `/api/auth/login`, `/api/auth/register` and catalog GETs (`/api/product`, `/api/product-variants`, `/api/category`, `/api/reviews`) are public. Most other endpoints need `Authorization: Bearer <token>`; product create/update/delete, image upload and `GET /api/product-variants/admin` require an `ADMIN` token. The admin variants endpoint is the only GET that includes `cost`.
- The backend has rate limits: login 5 requests per minute, register 3 per minute, and 60 requests per minute for everything else per user or anonymous IP. A blocked request returns `429` with a `Retry-After` header.
- Catalog GETs (`/api/product`, `/api/product-variants`, `/api/category`, `/api/reviews`) are public. Cart and cart-item endpoints need a token and use the signed-in customer's own carts.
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
- [x] Product detail page (`/product/:productId`) with header/footer, size selector, quantity stepper and mobile menu
- [x] Home and product detail pages load real products, variants and reviews from the backend API
- [x] Inactive or missing products show an unavailable message instead of product details; catalog queries stay fresh for 60 seconds
- [x] "Order" button on the product page adds the selected variant and quantity to the bag via the cart API (login required, returns to the product page after signing in)
- [x] Slide-in cart drawer at `/cart` (also opened by the bag icons) with Bag and Wishlist tabs, size/quantity editing, sold-out handling and totals
- [x] Real bag count in the header badges; the bag updates immediately after adding from the product page
- [x] Product header and home navbar show the signed-in user consistently
- [x] Sticky navigation and scroll-to-top on page changes
- [x] Admin dashboard shell: role-protected `/admin` routes and a sidebar with a mobile drawer
- [x] Overview page fed by the real backend (metrics, recent orders, inventory)
- [x] Role-based redirect after login (ADMIN → dashboard, customer → home)
- [x] Global `401` handling: stale sessions are cleared, public requests retry without the token, and protected pages fall back to `/login`
- [x] Admin Products page with live stats, filters, search and product CRUD (create/edit/delete basic product fields + discount)
- [x] Admin Product Variants page with live stats, filters, search, cost/price formatting, status badges and full CRUD (add/edit/delete)
- [x] Admin Inventory page with ledger table, reason filters, search, stock stat cards and a Restock modal
- [x] Admin Orders page with orders table, status filters, search and a live order detail panel
- [x] Admin Order Items page wired to the backend with live stats, status tabs, combined search, responsive table, full CRUD (add/edit/delete) and pagination (5 per page)
- [x] Admin product image upload from device (Cloudinary via `POST /api/product/{id}/image`) instead of an image URL field

## What to build next

- [ ] Wire the "+" button on home product cards to the cart API
- [ ] Show `discountPercentage` on the storefront catalog and product detail pages
- [ ] Product catalog page with search and category filtering
- [ ] Checkout page: choose address, create order (`POST /api/order`) and wire the drawer's Checkout button
- [ ] Address book page (list, add, edit, default address)
- [ ] Order history page (`GET /api/order`)
- [ ] Profile page (`GET /api/customer/me`, `PUT /api/customer/me`)
- [ ] Protect pages that need login and redirect to `/login`
- [ ] Admin pages beyond Overview, Products, Variants, Inventory, Orders and Order Items: categories, payments, customers, shipments
- [ ] Wire the "+ New Order" button on the admin Orders page (`POST /api/order`)
- [ ] PayWay payment flow in the checkout
- [ ] Search and category filtering on the home/catalog page

## Before you commit

- **Do not commit automatically.** The user tests changes first, then explicitly asks for a commit.
- Work on a feature branch and leave changes uncommitted until the user approves.
- Run `npm run lint` and `npm run build` before reporting the change as ready.
- Write a clear commit message when asked, for example `feat(frontend): add product catalog page`.
- Do not commit `.env` files.
