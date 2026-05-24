# DOS-TEA POS Database

## What is implemented now

The app now uses Dexie on top of the browser's IndexedDB database through `src/store/dbStorage.ts`.

- Works offline without internet.
- Keeps data on the same device/browser.
- Handles menu items, orders, expenses, customers, udhaar, inventory, and cart state.
- Starts empty, with no demo orders or fake menu data.

IndexedDB is the real offline database. Dexie is the database library that makes IndexedDB safer and easier to maintain for a POS app with orders, menu items, inventory, customers, expenses, and future sync.

## Best setup for offline plus online sync

Recommended stack:

- Offline database: Dexie + IndexedDB on every device.
- Online database: Supabase Postgres.
- Sync method: queue every local create/update/delete while offline, then push changes to Supabase when internet returns.
- Conflict rule: newest `updated_at` wins for normal records; orders should be append-only and never edited silently.

Supabase is a good fit because it gives you a real Postgres database, authentication, backups, APIs, and real-time updates without building a full backend first.

## Online database schema

Use `database/supabase-schema.sql` when you are ready to connect Supabase.

The app is not connected to Supabase yet because it needs your Supabase project URL and anon key. After those are available, add:

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Then add a sync service that maps IndexedDB data to the Supabase tables.
