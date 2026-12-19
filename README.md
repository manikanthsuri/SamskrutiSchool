# Samskruti School – Project Rating (QR)

Static site (GitHub Pages) + Supabase (free) for storage.

| Page | Who | Purpose |
|---|---|---|
| `index.html` | Admin (login) | Add projects (single / bulk paste from Excel), print QR codes |
| `rate.html?p=<id>` | Anyone scanning QR | Rate 1–10, one rating per phone per project |
| `results.html` | Admin (login) | Ranking, average, votes, CSV export, auto-refresh |

## 1. Supabase setup (5 min)
1. Sign up at https://supabase.com → **New project** (free plan, pick region *Mumbai*).
2. **SQL Editor → New query** → paste all of `supabase.sql` → **Run**.
3. **Authentication → Users → Add user** → create the admin email + password
   (tick *Auto confirm user*).
4. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up"
   so nobody else can create an admin account.
5. **Project Settings → API**: copy **Project URL** and **anon public** key into `config.js`.

## 2. GitHub Pages
1. Create a repo (e.g. `project-rating`) and upload all files:
   `index.html rate.html results.html style.css config.js logo.png`
2. Repo **Settings → Pages → Deploy from a branch → main / (root)** → Save.
3. After ~1 min the site is at `https://<username>.github.io/project-rating/`.

> Generate and print QR codes **only after** the site is on GitHub Pages, because the QR
> holds the live URL of `rate.html`.

## 3. On event day
- Admin opens `index.html`, logs in, adds the 180 projects (bulk paste), clicks **Print QR codes**.
- Stick each QR next to its project. Visitors scan → rate → done.
- Open `results.html` on a laptop/projector for the live ranking.

## 4. After 10 days
- `results.html` → **Export CSV** (keep for records).
- Supabase → Project Settings → **Delete project**. Delete or make the GitHub repo private.

## Notes
- The anon key in `config.js` is meant to be public; Row Level Security in `supabase.sql`
  lets the public only *read project names* and *insert ratings*. Results and editing need the admin login.
- Duplicate votes are blocked per browser (device ID). Someone could still vote again in
  incognito mode – fine for a school event. "Min votes to rank" on the results page stops a
  project with only 1–2 votes from topping the list.
