# Encore — How to put it online (no coding, no cost)

Good news: this app needs **no API key and no environment variables**, so deploying
it is much simpler than a typical app. It's free to host. Follow these steps.

You'll use two free things:
1. **GitHub** — stores your code online.
2. **Vercel** — turns the code into a live website (gives you a free web address).

Time: about 20 minutes.

---

## STEP 1 — Put the code on GitHub

1. Make a free account at https://github.com
2. Click the **+** (top right) → **New repository**.
   - Name it `encore` (or your own name). Set **Private** if you like. Click **Create**.
3. On the new repo page, click the link **"uploading an existing file."**
4. Open your unzipped `encore` folder, select **everything inside it** (all files and
   folders — not the outer folder), and drag them into the upload box.
5. Wait for upload to finish, then click **Commit changes**.

---

## STEP 2 — Deploy on Vercel

1. Go to https://vercel.com → **Sign up** → **Continue with GitHub**.
2. Dashboard → **Add New… → Project**.
3. Find your `encore` repo → **Import**.
4. Vercel detects Next.js automatically. **Don't change anything.** (No environment
   variables to add — this app doesn't need any.)
5. Click **Deploy**. Wait ~1–2 minutes.
6. You get a free live link like `encore.vercel.app`. Click it — you're live.

---

## STEP 3 — Test it

- Click **Log a gig**, search an artist (e.g. "Arctic Monkeys") or type one in.
- Add a venue, city, country, date, and ticket price → **Save gig**.
- Check the stats card at the top updates (shows, artists, cities, hours, spent).
- Check the gig appears as a ticket stub, and the country shows in your Passport.
- Refresh the page — everything should still be there (saved in your browser).

---

## STEP 4 — Make it yours

- **Name:** open `lib/config.ts`, change the `APP_NAME` line, save, re-upload that one
  file to GitHub (Vercel redeploys automatically).
- **Add more artists:** same file, add names to the `ARTISTS` list.
- **Custom web address (optional, costs money):** in Vercel → Settings → Domains.
- **Google Analytics later:** in `app/layout.tsx`, replace `G-XXXXXXXXXX` and uncomment
  the two script blocks.

---

## What this version does and doesn't do (be clear with yourself)

**It does:** let anyone log the gigs they've been to, see their stats, build a passport
of places, and screenshot a shareable stats card. It saves to their browser. It's free
to run forever.

**It does NOT (yet):** have accounts, let people follow each other, or have group chats
per show. Those are the "Phase 2" social features — they need a proper database, real
accounts, and moderation, which is a much bigger project best built in a no-code tool
(like Bubble or Glide) AFTER this free version proves people actually want it.

---

## The honest next step

Getting it live is step one. The real test is whether the shareable stats card makes
people want to post it. Put it in front of concert-goers — music subreddits, gig
Discords, a TikTok showing your own stats — and watch if anyone bites. That reaction
tells you whether the bigger social version is worth building. Cheap to find out, and
it's the only thing that tells you if this has legs.
