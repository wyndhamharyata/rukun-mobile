# Rukun · Sprint 1 plan

> [!abstract] At a glance
>
> - **Sprint:** Mon 7 – Fri 11 Dec 2026. The report is due at the end of Friday.
> - **Goal:** _Koordinator bisa login, membuat keluarga, mengundang anggota, dan berkirim pesan di ruang chat secara real-time._
> - **Done means:**
>   - The emulator runs Laras's whole path against the deployed API.
>   - Sari's messages arrive live through a script.
>   - The API tests pass, the repo is public, and SST deploy is green.
> - **Sources:** hi-fi PDF (pages 1–9), the final HTML deck, Sprint Planning, Product Backlog, `CONTEXT.md`, the usability README, Fable 5.2's review, and the docs for Hono, Better Auth, TanStack DB, LiveStore and Expo, checked on 10 Dec.

> [!warning] Changed since your first answers
>
> - **npm workspaces**, not pnpm.
> - **Hono v5** (5.0.0, released 8 Dec).
> - **W1 page in Hono JSX**, no React.
> - **valibot**, not zod.
> - **Auth is Better Auth**, not OpenAuth or hand-rolled. See §5.1.
> - **Login by link, not by typing a code.** This follows the lecturer's feedback that older people struggle with OTP codes. Typing the code stays as a fallback.
> - **Android App Links in S1**, so login and invite links open the app directly instead of Chrome.
> - **One D1 database holds all the data, in the Asia-Pacific region.** No more database per family or Directory DO. Each family keeps one Durable Object, but only to hold its open sockets; it stores nothing. The sprint plan said "skema SQLite di Durable Object", and the report states the change.
> - **Sync is TanStack DB on the phone.** The family hub pokes the phones, and each phone pulls what changed. See §5.2.
> - **Push goes through a Cloudflare Queue to Expo Push.** It is designed now and built in S2. See §5.3.
> - **Errors follow four designed patterns.** See §3.

---

## 1. Screen map

Every screen the real app needs, from the hi-fi plus what is missing. Black borders are hi-fi screens. Orange dashed borders are screens we design now. Red dashed borders are things nothing defines.

![Screen map 1: getting in](../img/screen-map-entry.png)

![Screen map 2: inside the app](../img/screen-map-app.png)

## 2. Flows in Sprint 1

![Flows](../img/flows.png)

> [!info] Two links, both open the app directly
>
> - **Login link:** tap it, and you are logged in. No typing.
> - **Invite link:** tap it, and J1 opens with the family.
>
> If the app isn't installed, the invite link opens W1 in Chrome. W1 shows the code to type after installing, because Android drops a link across an install from outside a store.

## 3. New screens

These are drawn with the hi-fi tokens from page 9. They follow your UI rules: no eyebrows, no helper text, no secondary descriptions.

![New screens: log in with a link](../img/new-screens-auth.png)

![New screens: start a family](../img/new-screens-start.png)

![New screens: joining](../img/new-screens-invite.png)

![New screens: the two empty tabs](../img/new-screens-inside.png)

![Error states](../img/errors.png)

> [!example] Error patterns
>
> | Pattern             | When             | Looks like                                                                                                       |
> | ------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
> | **1 · Inline**      | A field is wrong | Red field, then a red-tinted box with a "!" icon. The box says what's wrong and what's left, e.g. "sisa 2 kali". |
> | **2 · Full screen** | Can't continue   | Red gloss tile, a plain heading, one line saying what to do, one button.                                         |
> | **3 · In place**    | One item failed  | The item stays dimmed, with "Gagal terkirim" and a gloss ULANGI.                                                 |
> | **4 · Status**      | Connection down  | An amber dot and "Menghubungkan…" in the header. Nothing is blocked.                                             |
>
> Text on the red tint is `#A8281E`, a 6:1 contrast. The hi-fi `#D9453B` stays for icons, borders and the tile.

## 4. Gaps in the design

Numbers on the real screens match the lists below. **G** = we fix it in Sprint 1, **D** = needs your decision, **L** = later, goes to the backlog.

![Gaps on the hi-fi screens](../img/gaps.png)

> [!danger] G · fix in Sprint 1
>
> - **G1** No login screens → A1, A2 (tap the link), A2b (type the code), A3.
> - **G2** Signed in but no family: nowhere to go → M0.
> - **G3** One link but a row per person; Mama would join twice → J2 "Siapa Anda?".
> - **G4** Joining has no screens or errors → J1, J2, full-screen errors.
> - **G5** A link opens Chrome, and does nothing useful without the app → App Links + W1 with the code.
> - **G6** TAMBAH ANGGOTA opens nothing → B1.
> - **G7** TAMBAH RUANG opens nothing → R1.
> - **G8** Step 2 of 2 has no exit → SELESAI button.
> - **G9** BERGABUNG can't exist right after creating the family, and 02 is unreachable later → Saya → Anggota.
> - **G10** Saya has no design, so logout has no home → P1.
> - **G11** Hari ini has nothing until tasks exist → empty state H0.
> - **G12** Search, "…" and mic are drawn but built later → shown disabled.
> - **G13** No rules for time labels, unread and initials → defined in §6.
> - **G14** All three starter rooms can be toggled off → empty state.
> - **G15** Only three room colours exist → fixed palette, in order.
> - **G16** No loading, failed or offline states → patterns 3 and 4.
> - **G17** No error design anywhere → the four patterns in §3.

> [!question] D · your decision
>
> - **D1** 02 promises WhatsApp reminders, which are Rukun Plus and S4. Kept as designed for now. Reword before a real pilot?
> - **D2** Who picks Sederhana: Laras on 02, or Mama on 03? _(before S2)_
> - **D3** Every room is the whole family, so Ibu sees her own birthday planning. Private rooms?
> - **D4** What is a Kabar: every message, Laras's posts, or flagged announcements? _(before S2)_
> - **D5** Sederhana has no Saya, so Mama can't log out or switch back. _(before S2)_
> - **D6** Which screen does tapping push 10 open? _(before S2)_
> - **D7** The backlog and the sprint plan disagree on 6.2, 4.3 and 8.1. Which one is right?
> - **D8** A2 says "Cek WhatsApp", but WhatsApp or SMS depends on research 8.1. In S1 the link is only printed to the log.

> [!info] L · later
>
> - **L1** Renaming a room is promised on 01 but nothing does it.
> - **L2** Tapping the room header on 05 does nothing.
> - **L3** No push for chat messages.
> - **L4** No way to remove a member, leave, hand over admin, delete an account, or undo a wrong pick on J2.
> - **L5** The invite code can't be revoked.
> - **L6** Messages can't be edited or deleted.
> - **L7** Catatan has no screen.
> - **L8** Telepon has no design.
> - **L9** The deadline picker on 07 has no design.
> - **L10** Bapak can't be linked by his WhatsApp number once he installs.
> - **L11** Screens 01 and 02 were never usability-tested.
> - **L12** There is no store listing or APK link for W1 to point to.
> - **L13** Laras can't send Mama a personal login link from 02, so Mama still has to log in herself. Planned with 03 in S2.

---

## 5. Tech decisions

![Architecture](../img/architecture.png)

> [!tip] Data layout: one D1, socket-only hubs
>
> - **One D1 database** holds the Better Auth tables, families, members, rooms, messages, read markers and invite codes. Later it holds tasks and push tokens too. It is placed in Asia-Pacific (location hint `apac`), because the families are in Indonesia.
> - **Every family-scoped row has a `family_id`** and the version it last changed at. Each family row keeps a `version` counter.
> - **A write is one D1 transaction.** It bumps the family's version and writes the row with that number, in one `batch`.
> - **The family hub** is a Durable Object with one instance per family. It holds hibernated sockets and stores nothing. After a write, the Worker tells it the new version, and it pokes every phone of that family.
> - **Why not a database per family:** a family isn't a business boundary the way a studio is in ulem. One database keeps these questions as plain SQL: pilot metrics across families, finding a member by phone when a WhatsApp reply arrives (S4), and push tokens next to sessions (S2).
> - **The cost of this choice:** separation is in the code, not in the structure. The `family_id` always comes from the session's membership, never from the request. Tests check that every route answers 404 for another family's data.

### 5.1 Auth → Better Auth, login by link

> [!tip] Pick: Better Auth 1.7 with the phone-number and Expo plugins
>
> - **Login link.** The phone plugin's `sendOTP` gets the code and builds `https://rukun.mwyndham.dev/m#<phone>-<code>`. The message carries both the link and the code. In S1 it only goes to the Worker log. Later the same function sends it over WhatsApp or SMS (D8).
> - **Only the app logs in.** Tapping the link opens the app through App Links, and the app calls `phoneNumber.verify`. The code sits after the `#`, so it never reaches a server. Link previews and server logs can't see it or use it up.
> - **Typing is the fallback.** A2b reaches the same verify call. A code lasts 15 minutes and allows 3 attempts.
> - **The Expo plugin keeps the session in SecureStore.** The same cookie authorises the API calls and the WebSocket.
> - **Sessions are per device.** That's where S2 hangs push tokens.
> - **The phone number is the identity.** That matches WhatsApp reminders (S4) and the Telepon tab (S3).
> - **Rate limiting is built in.** On Workers it reads `cf-connecting-ip`.

| Option                        | Why not                                                                   |
| ----------------------------- | ------------------------------------------------------------------------- |
| Better Auth magic-link plugin | It's email only, and older family members rarely read email.              |
| OpenAuth                      | Last release Mar 2025. Its flow is a web page reached through a redirect. |
| Clerk                         | Hosted outside Cloudflare, and SMS costs money from day 1.                |
| Firebase Auth                 | Needs native modules, and SMS is billed.                                  |
| Hand-rolled                   | Your call: no.                                                            |

### 5.2 Sync → TanStack DB, poke then pull

![Sync](../img/sync.png)

> [!tip] Pick: TanStack DB 1.0 RC on the phone; D1 decides the order
>
> - **The server decides.** Some writes must be checked on the server: invite claims now, WhatsApp "SELESAI" replies in S4.
> - **Optimistic by default.** The phone makes the message id itself. The pending row and the synced row share it, so nothing needs reconciling.
> - **Poke, then pull.** Every write bumps the family's version in D1. The hub only says "version 42 now". The phone then pulls everything newer than the last version it saw. Order comes from D1, so a late or lost poke can't put messages out of order or drop one. The next pull catches up, and so does a reconnect.
> - **Live queries.** Screens read collections that update when the data does: room list, unread counts, messages.
> - **Ready for offline later.** TanStack has an Expo SQLite persistence package and an offline outbox. The persistence package only accepts `expo-sqlite` 55 or 57, and SDK 58 ships 58, so it waits.
> - **valibot schemas everywhere.** The same Standard Schema objects check requests in Hono v5 and type rows in TanStack DB collections.

| Option                   | Why not (now)                                                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LiveStore 0.5            | Event-sourced and runs on Cloudflare DOs, but writes made by the server (WhatsApp replies) need a server-side store. It also advises against npm and is pre-1.0. **Runner-up.** |
| Zero 1.12                | Needs Postgres plus a long-running cache server, so we'd leave the DO plan.                                                                                                     |
| PowerSync                | Needs Postgres plus their service.                                                                                                                                              |
| Turso sync               | Managed libSQL with sync to the phone, but it runs outside Cloudflare. Its sync is per database, which pushes back toward one database per family.                              |
| TanStack Query + refetch | Simplest, but no optimistic writes or live queries. **Fallback if sync slips.**                                                                                                 |

### 5.3 Push → Queue → Expo Push (S2, design only)

![Push](../img/push.png)

> [!note] What Sprint 1 does for push
> Nothing is built. Better Auth sessions are where push tokens will live in S2. S2 also needs a Firebase project for Android FCM.

### 5.4 Versions (checked 10 Dec)

| Piece                                      | Version                            |
| ------------------------------------------ | ---------------------------------- |
| Expo SDK                                   | 58 (59 was tagged `next` on 9 Dec) |
| Hono                                       | 5.0.0                              |
| Better Auth, `@better-auth/expo`           | 1.7.30                             |
| TanStack DB, `@tanstack/react-db`          | 1.0.0-rc.1.8                       |
| valibot                                    | 1.6.0                              |
| drizzle-orm (D1 and DO SQLite, as in ulem) | 0.45.4                             |
| SST                                        | 4.17.2 (DO setup copied from ulem) |
| vitest-pool-workers / vitest               | 0.23 / 4.1                         |

### 5.5 Repo

```
rukun-mobile/
├─ package.json     npm workspaces
├─ sst.config.ts
├─ apps/api         Hono v5 Worker
├─ apps/mobile      Expo app
├─ scripts/         seed, post-as
└─ docs/sprint-1/   plan, log, img
```

---

## 6. Rules the design doesn't give

> [!example] Decided here
>
> - **Status on 02:**
>   - ADMIN for the creator.
>   - TANPA APLIKASI for a no-app row.
>   - BERGABUNG once someone claimed the row.
>   - DIUNDANG for everything else.
> - **Unread:** other people's messages newer than my last read. Opening a room marks it read, and so does every message that arrives while it's open.
> - **Time on 04:** `09.12` today, `SEN`–`MIN` within 6 days, `17 NOV` before that. The date separators on 05 read `SEL 17 NOV`.
> - **Avatar:** first letter, or two letters if that one is taken (`B` Bapak, `By` Bayu). The colour follows page 2's palette in the order people are added.
> - **Room name:** lowercase `a-z 0-9 -`, 1–24 characters, unique. Spaces become `-`.
> - **Family name:** 1–40 characters.
> - **Login code:** 6 digits, 15 minutes, 3 attempts. KIRIM ULANG makes a new one.
> - **Members count** ("10 anggota") counts every row, joined or not.
> - **One family per account.** An invite from another family is refused with a full-screen error.
> - **Permissions:** anyone may add rooms, add members and share the link.
> - **Family scope:** routes take the family from the session's membership. Another family's id answers 404.

---

## 7. Tasks → issues → PRs

Each task is one issue and one commit. Each story is one PR. Stories are built top to bottom (API, screens, proof), so PRs land through the sprint instead of all on Friday. The way of working is in [How we work](../how-we-work.md).

| PR                       | Issue · task                                                                                                                              | Day |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | --- |
| **T01 · Setup**          | #1 T01a npm workspaces, SST, Hono v5 hello, Actions · #2 T01b D1 schema with drizzle · #3 T01c family hub DO, `/sync`, phone sync adapter | Thu |
| **T02 · UI kit** _(new)_ | #4 T02 fonts, gloss button, toggle, NavBar, avatar, the four error patterns                                                               | Thu |
| **1.1 · Login**          | #5 1.1a Better Auth login by link + code _(replaces the OpenAuth issuer)_ · #6 1.1b A1, A2, A2b, A3, link handler, session guard          | Thu |
| **1.2 · Buat keluarga**  | #7 1.2a create family with three rooms · #8 1.2b M0, screen 01                                                                            | Fri |
| **1.3 · Undangan**       | #9 1.3a members, invite, join and claim, W1, `assetlinks.json` · #10 1.3b 02, B1, J1, J2, intent filter                                   | Fri |
| **2.1 · Daftar ruang**   | #11 2.1 screen 04, R1, unread                                                                                                             | Fri |
| **2.2 · Pesan**          | #12 2.2a messages, read markers · #13 2.2b screen 05, live updates, failed and offline states                                             | Fri |
| –                        | production deploy, full run, demo video, seed + post-as scripts                                                                           | Fri |
| –                        | one-page report PDF                                                                                                                       | Fri |

> [!failure] If we fall behind, cut in this order
>
> 1. Unread badge.
> 2. R1 Tambah ruang.
> 3. TANPA APLIKASI option in B1.
>
> Two clients chatting live and the login link are never cut. If the TanStack sync adapter slips, fall back to TanStack Query with a refetch on each socket message. That fallback is reported.

> [!note]- All decisions so far (click to open)
>
> | Topic          | Decision                                                                                                                                                                                                                                   |
> | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
> | Repo           | Monorepo in `~/side_project/rukun-mobile`, public `wyndhamharyata/rukun-mobile`, noreply email in this repo only.                                                                                                                          |
> | Mobile         | Expo + expo-router, dev build, Android emulator only, no web build.                                                                                                                                                                        |
> | API home       | One Worker, `rukun.mwyndham.dev` on production, workers.dev on dev stages.                                                                                                                                                                 |
> | Data           | One D1 (`apac`) for all tables. One Durable Object per family, for sockets only.                                                                                                                                                           |
> | Login          | Indonesian numbers (08xx, 628xx, +628xx stored as +628…). Link + 6-digit code, printed to the Worker log on every stage. App Links open the app.                                                                                           |
> | Invite         | One family link. Joiners pick their row on J2 or create one.                                                                                                                                                                               |
> | B1             | Name, display preset, "tanpa aplikasi" with a WhatsApp number.                                                                                                                                                                             |
> | R1             | Name only, colour automatic, anyone.                                                                                                                                                                                                       |
> | Display        | Presets are stored; everyone sees Standar in S1. 03 joins the join flow in S2.                                                                                                                                                             |
> | Later controls | Disabled. Hari ini and Saya are enabled; the app opens on Ruang.                                                                                                                                                                           |
> | Hi-fi copy     | Kept as designed.                                                                                                                                                                                                                          |
> | Style          | Full gloss on key elements. Atkinson Hyperlegible Next + Mono. Four error patterns.                                                                                                                                                        |
> | Validation     | valibot.                                                                                                                                                                                                                                   |
> | Demo           | One emulator as Laras plus a script posting as Sari. Seeded Anindita family.                                                                                                                                                               |
> | Chat push      | None; listed as L3.                                                                                                                                                                                                                        |
> | Process        | See [How we work](../how-we-work.md): issue per task, PR per story, Actions, emulator evidence + video, your checklist, you merge. `log.md` daily (Mon–Wed left for you). 1-page PDF report in the house style, AI help mentioned briefly. |

> [!warning] Not checked yet, and risks
>
> - Better Auth's Expo guide targets SDK 55. I haven't run it on 58.
> - I haven't confirmed the phone plugin's option names for the 15-minute expiry and 3 attempts.
> - App Links verification needs the app's signing fingerprint in `assetlinks.json`, and `rukun.mwyndham.dev` has to be live. If verification fails, the link falls back to W1 in Chrome.
> - TanStack DB is a release candidate.
> - D1 migrations need wrangler next to SST. ulem shows the pattern, but I haven't run it here.
> - Family separation now lives in code. One missed `family_id` filter would leak data, so the 404 tests are part of done.
> - D1 has no interactive transactions. The version bump and the write go in one `batch`, and I haven't tested that pattern under concurrent writes yet.
> - Login messages only reach the Worker log, so only you can sign in on production. It's a closed demo, and the report says so.
> - The sprint ends tomorrow. Most of the screens are Friday work.
