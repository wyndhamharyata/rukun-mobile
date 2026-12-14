# Sprint 2 · Plan

> [!abstract] Goal
> Pesan bisa diubah menjadi tugas sampai selesai, dan anggota yang lebih tua bisa membaca kabar serta menyelesaikan tugas di tampilan Sederhana.
>
> 13 SP, issues #30–#42, plus T06 (#68). 14–18 Dec.

## 1. Where we check screens

The emulator is busy with other work this sprint, so every screen is checked on the **web build** of the same app (Expo web, react-native-web) at `http://localhost:8090`. A Playwright script drives it in Helium with a fresh profile: one browser context per family member, so Laras and Sari chat side by side. The login link from the **api** pane opens as `http://localhost:8090/m#<phone>-<code>`.

| What changes on web      | How                                                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Session                  | The browser keeps the cookie. `src/storage.web.ts` replaces SecureStore with an empty store.                                              |
| API calls and the socket | No stored cookie means `credentials: "include"`, and the socket opens without headers.                                                    |
| API                      | `WEB_ORIGIN` (local `wrangler.jsonc` only) turns on CORS and adds the origin to Better Auth's `trustedOrigins`. Production never sets it. |
| Push (4.3)               | Expo Push can't reach a web page. 4.3 is proven by API tests, and the real push waits for a phone.                                        |

## 2. Decisions

| #   | Question                  | Decision                                                                                                                                                                                                                                        |
| --- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D2  | Who picks Sederhana       | Laras sets the preset in B1, as in S1. After Mama joins (J2), 03 opens once with that preset chosen, and she can change it.                                                                                                                     |
| D4  | What is a Kabar           | Messages written by the family's admin, from every room, newest first. BARU marks the ones newer than the member's read marker for that room.                                                                                                   |
| D5  | Leaving Sederhana         | A `TAMPILAN` text button in the header of every Sederhana tab opens 03 with a back arrow. Saya gets a `Tampilan` row above `Anggota`. KELUAR stays in Standar's Saya only, so Mama can't log out by accident. Picked after a design brainstorm. |
| D6  | Where push 10 opens       | Hari ini: 11 in Standar, 11S in Sederhana.                                                                                                                                                                                                      |
| L9  | Deadline picker on 07     | A bottom sheet with the next 14 days as rows (`Hari ini`, `Besok`, `Sab 19 Des`…). A date only, no time.                                                                                                                                        |
| –   | Font size                 | The 03 slider has five steps and is stored on the member row. It scales the Sederhana screens; Standar keeps the hi-fi sizes.                                                                                                                   |
| –   | ACARA and CATATAN on 06   | Shown disabled, like the other later controls. Events are Sprint 4; Catatan is L7.                                                                                                                                                              |
| –   | "WhatsApp atau SMS" on 07 | Shown disabled with PLUS. That's 8.2 in Sprint 4.                                                                                                                                                                                               |

## 3. Contract

### Data (D1)

`tasks`: `id` (made by the phone), `family_id`, `message_id`, `room_id`, `title` (1–120), `assignee_id`, `created_by`, `due_on` (`YYYY-MM-DD`, Jakarta date), `notify` (app push on or off), `done_at`, `done_by`, `version`, `created_at`.

`members.font_size`: 0–4, default 1.

`push_tokens`: `token` (key), `member_id`, `created_at`.

### Routes (all under `/api/f/:familyId`, family from the session)

| Route                      | Story | Body                                                  | Answers                                                                                   |
| -------------------------- | ----- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `POST /tasks`              | 3.2a  | `{ id, messageId, title, assigneeId, dueOn, notify }` | 201 `{ id }` · 200 for the same id again · 404 for a message or member outside the family |
| `POST /tasks/:taskId/done` | 4.2   | `{ done }`                                            | 204 · 403 unless the assignee or the creator · 404 outside the family                     |
| `PATCH /members/me`        | 6.1   | `{ display, fontSize }`                               | 204                                                                                       |
| `PUT /push-token`          | 4.3   | `{ token }`                                           | 204                                                                                       |
| `DELETE /push-token`       | T07   | `{ token }`                                           | 204                                                                                       |

`/sync` returns `tasks` next to the other tables. Every write goes through `writeFamily`, so the hub pokes every phone.

Hari ini needs no route: the phone filters the synced tasks (4.1a).

### Screens

| Screen                                   | Route                                                 | Story |
| ---------------------------------------- | ----------------------------------------------------- | ----- |
| 06 action sheet                          | in `room/[id].tsx`                                    | 3.1   |
| 07 Tugas baru, PIC sheet, deadline sheet | `new-task.tsx`                                        | 3.2b  |
| 09 task card under its message           | in `room/[id].tsx`                                    | 3.3   |
| 11 + 14 Hari ini                         | `(tabs)/today.tsx`                                    | 4.1   |
| 03 Pilih tampilan                        | `display.tsx`                                         | 6.1   |
| 04S Kabar, 05S one Kabar, Balas          | `(tabs)/news.tsx`, `kabar/[id].tsx`, `reply/[id].tsx` | 6.2   |
| 11S Hari ini Sederhana                   | `(tabs)/today.tsx`                                    | 6.3   |

## 4. Tasks → PRs

PRs are stacked in this order, each on the one before it.

| PR                       | Issues        |
| ------------------------ | ------------- |
| T06 · Versi web          | #68           |
| 3.1 · Aksi pesan         | #30           |
| 3.2 · Form tugas         | #31, #32      |
| 3.3 · Kartu tugas        | #33           |
| 4.1 · Hari ini           | #34, #35, #36 |
| 4.2 · Tandai selesai     | #37           |
| 6.1 · Pilih tampilan     | #38           |
| 6.2 · Kabar              | #39, #40      |
| 6.3 · Hari ini Sederhana | #41           |
| 4.3 · Push tugas baru    | #42           |

> [!failure] If we fall behind, cut in this order
>
> 1. 4.3 push (prioritas Sedang).
> 2. 4.1c summary of tasks from me.
> 3. The font size slider (keep the two presets).
