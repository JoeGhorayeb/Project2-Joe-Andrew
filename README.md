# Clothes Store – CSC456 Project 2

Server-rendered full-stack app built with **Node.js, Express, MongoDB/Mongoose and EJS** following MVC.
The authentication is based on the ch05 *EJS + JWT cookie auth* demo (`populateUser`, `authenticateToken`,
`isAdmin`, JWT stored in an `httpOnly` cookie), extended with a MongoDB user model, registration and role-based
access to a full dashboard. There is no JSON API: every page is rendered on the server.

## Structure

```
models/        Mongoose schemas: User, Customer, Product, Order
controllers/   Business logic, renders EJS views
routes/        URL -> controller mapping + auth/role middleware
middleware/    auth.js: populateUser, authenticateToken, isAdmin, authorizeRoles
views/         EJS templates (partials/, auth/, admin/, customers/, products/, orders/)
public/        CSS and product images
utils/         small helpers (form errors, checkbox arrays)
app.js         Express app setup
server.js      Loads .env, connects to MongoDB, starts the server
seed.js        Demo accounts + sample data
```

## Pages

| Route | Access |
|-------|--------|
| `/` Home | public |
| `/login`, `/register`, `/logout` | public |
| `/dashboard`, `/customers` | admin only |
| `/products` | logged in (view). Create/edit/delete: admin only |
| `/orders` | user: place orders and see own orders. admin: all orders, edit, delete |
| `/profile` My account: change own username and photo (click your picture/name in the nav bar) | logged in |
| `/admin` Admin panel: change roles, delete users | admin only |

## Entities and relationships

- **Customer → Order**: one-to-many (`order.customer`, orders entered by an admin)
- **User → Order**: one-to-many (`order.user`, orders placed by a logged in user)
- **Order ↔ Product**: many-to-many (`order.products[]`)
- Full CRUD for Customers, Products and Orders. The order form manages both relationships.
  A customer's page lists their orders, a product's page lists the orders that contain it.

## Auth and roles

- Passwords are hashed with **bcrypt** (pre-save hook in `user.model.js`) and never selected by default.
- On login/register a **JWT** (`id`, `username`, `role`, 1h expiry) is signed with `JWT_SECRET` and stored in an
  `httpOnly`, `sameSite=lax` cookie (`secure` in production).
- `populateUser` verifies the token on every request and loads the user from MongoDB.
  `authenticateToken` redirects to `/login` when there is no valid token. `isAdmin` / `authorizeRoles` check the role.
- Roles:
  - **admin**: full CRUD on everything, dashboard, admin panel (change user roles, delete users).
  - **user**: can only browse products, place orders (always for their own account, status starts as pending)
    and see their own orders. Logged in users land on `/products`, admins on `/dashboard`.
- Every user edits their own username and photo on `/profile` (the role cannot be changed there).
- Profile photos are uploaded with **multer** (images only, max 1 MB) and stored in MongoDB, because Render's
  disk is wiped on every deploy.
- The first account registered becomes admin. The role is never taken from the form.

## Run locally

```
npm install
cp .env.example .env    # fill in MONGODB_URI and JWT_SECRET
npm run seed            # optional: admin/admin123, user/user123 + sample data
npm run dev             # http://localhost:3000
```

## Deployment (Render + Atlas) and CI/CD

1. MongoDB Atlas: create a cluster, a database user, and allow network access from `0.0.0.0/0`.
2. Render: New → Web Service → connect this GitHub repo. Build `npm install`, Start `npm start`.
   Environment: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`. Settings → **Auto-Deploy: Off**.
3. Render → Settings → copy the **Deploy Hook** URL. GitHub → Settings → Secrets and variables → Actions →
   new secret `RENDER_DEPLOY_HOOK_URL`.
4. Every push to `main` runs `.github/workflows/deploy.yml`: `npm ci`, `npm test`, then calls the deploy hook.

Flow: edit in VS Code → `git commit` → `git push` → GitHub Actions → Render redeploys.
