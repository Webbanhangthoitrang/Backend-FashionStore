# Fashion E-commerce Backend (Minimal runnable scaffold)

This repository is a scaffold built from the structure you provided. I completed `utils/helpers.js` and added minimal placeholder controllers, models, routes and services so the app can start quickly for development/testing.

What I implemented:
- Completed `utils/helpers.js` (password, jwt helpers, SKU generator finished).
- Added `server.js`, `app.js`, `config`, `middleware`, `utils` files (using the content you provided).
- Added minimal routes/controllers/models that return sensible JSON so the server can boot and endpoints can be tested.
- Added a `README.md` with basic instructions.

How to run:
1. Copy `.env.example` to `.env` and edit values (DB connection, JWT secrets).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start server in dev:
   ```bash
   npm run dev
   ```
4. The server listens on `PORT` (default 3000). Visit `/health` to confirm.

Notes and limitations:
- Models are minimal placeholders using `mysql2` pool; database tables are not auto-created by this scaffold.
- Controllers/services are basic stubs to help you test routing and responses.
- For a production-ready app you should replace placeholders with full implementations, add migrations/seeders, and secure secrets.

If you want, I can next:
- Implement full models and CRUD for `User` and `Product`.
- Create `database/schema.sql` and `seeds.sql` for MySQL.
- Add Postman collection or automated tests.

Enjoy — Giap!

---
# Assistant: Quick start (added)
1. Copy `.env.example` to `.env` and edit DB + Cloudinary + ADMIN + JWT values.
2. Create DB and run migrations in `migrations/`.
3. `npm install` then `npm start`.
4. Swagger UI: http://localhost:3000/api-docs
5. Login: POST /api/auth/login with admin email/password from .env to get JWT.

## Fix registration 500: missing createdAt/updatedAt on users

If you encounter MySQL error "Unknown column 'createdAt' in 'field list'" during registration:

1) Apply the idempotent DB patch (Windows):

```
apply-db-patches.bat
```

2) Verify schema quickly:

```
mysql -u root -p -h localhost fashion_db < verify-database.sql
```

Optional quick test:

```
mysql -u root -p -h localhost fashion_db < test-user-timestamps.sql
```

This ensures the `users` table has `createdAt` and `updatedAt`, as expected by Sequelize.

### Temporary workaround (if you can't patch DB immediately)

Set environment variable to disable timestamps for User temporarily:

```
SEQ_USER_TIMESTAMPS=false
```

Restart the server, register your account(s), then revert this to default (or remove it) after you apply the DB patch.

### Debug DB schema quickly

Enable a temporary endpoint to inspect connected DB and `users` columns:

```
DEBUG_DB=1
```

Then open in browser:

```
http://localhost:3000/__debug/db
```

It will show current database name and the exact columns on `users`, plus whether `createdAt` (camel) or `created_at` (snake) exists.

### If your DB uses snake_case timestamps

You can map the column names via env vars without code changes:

```
SEQ_USER_CREATED_AT=created_at
SEQ_USER_UPDATED_AT=updated_at
```

Keep `SEQ_USER_TIMESTAMPS` as default (true) in this case.
