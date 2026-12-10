# Code standards

These rules cover every change in this repo. They adapt the rules of five earlier projects: ulem, goui, reader-hero, onlymuse and thor. This page drops the rules that only fit Astro, htmx or daisyUI. A rule with the source "new" comes from this stack.

> [!info] How to use this page
>
> - Each rule has a number, a short reason and a last line.
> - The last line names a file in this repo that shows the rule. Then it names the source rule.
> - "ulem 7" means rule 7 of `ulem/CLAUDE.md`. "new" means no earlier project has the rule.
> - A rule can make the code worse. Then keep the better code. Give the reason under **Catatan review** in the PR.
> - Never drop a rule silently.
> - A brief for an executor names the rule numbers it must follow.
> - Rule numbers never change. A new rule takes the next free number. Inside a section, numbers can run out of order.

> [!tip] At a glance: the ten that matter most
>
> 1. **The session decides the family.** Another family's id answers 404. (rule 19)
> 2. **Every family write goes through `familyWrite`.** (rule 27)
> 3. **A handler declares `incomingSchema`, `Incoming` and `Outgoing`.** (rule 17)
> 4. **Screens read family data through live queries,** never through a fetch. (rule 35)
> 5. **Only `theme.ts` and `Gloss.tsx` hold raw colours.** (rule 47)
> 6. **No eyebrows, helper text or secondary descriptions.** (rule 51)
> 7. **Hi-fi copy stays exact.** UI copy is Indonesian. (rule 52)
> 8. **Every error uses one of the four patterns.** (rule 53)
> 9. **Tests drive the real worker.** A test name reads "given …, …". (rules 56, 58)
> 10. **Plain words, active voice, one fact per sentence.** (rules 2, 72, 73)

---

## 1. Plain English and general TypeScript

**1. Write for the reader. This rule breaks every tie between the rules below.**
Judge code by the time another person needs to understand it. A reader holds about four things in mind at once.
no reference file · goui 1, reader-hero 1, onlymuse 1

**2. Use plain words in code, names, comments, docs and commits.**
A metaphor makes the reader translate. Never write these words or their other forms: `bail`, `absent`, `no-op`, `falls through`, `survives`, `lands`, `leaves`, `invariant`, `gap`, `sits` (for placement), `minted`, `guard`, `adds`, `call site`, `gate`, `cut` (for a branch), `shape`, `spike`, `freeze`, `outrank`, `seam`, `surface` (as a noun), `load-bearing`, `carries the weight`, `honest` or `lie` (about code), `earns its place`, `holds the contract`. A name never holds one of them. A name that a library owns keeps its spelling. "Add" as a button label or an action name is fine.
`apps/api/src/db/index.ts:34` · ulem 10, goui 2.1 and 2.2, onlymuse 2.1 and 2.2

**70. No em dashes, no en dashes and no semicolons in prose. A colon only opens a list or an example.**
A dash or a semicolon joins two facts into one sentence. Never write a short label, then a colon, then its explanation.
no reference file · goui 2.3, onlymuse 2.3

**71. Never claim weight. State the fact.**
Words such as `critically`, `significantly`, `the key insight`, `this is important` and `make no mistake` hold no fact. A reader skips them.
no reference file · goui 2.4, onlymuse 2.4

**72. One fact per sentence.**
Never join two facts with `because`, `therefore` or `hence`. Never join them with a comma and `and`. Write two sentences. Two short sentences read faster than one long one.
no reference file · goui 2.5 and 2.6, onlymuse 2.5 and 2.6

**73. Name the actor and give it an active verb.**
"The engine pulls the rows" names who acts. "The rows are pulled" hides the actor. Never write `is`, `are`, `was` or `were` with a past participle.
no reference file · onlymuse 2.9, thor 2.9

**74. Use simple tenses.**
"D1 refused the write" reads faster than "D1 has refused the write".
no reference file · onlymuse 2.10, thor 2.10

**75. A sentence holds at most 25 words. An instruction holds at most 20 words and one action.**
A long sentence makes the reader hold its start until its end.
no reference file · onlymuse 2.11, thor 2.11

**76. Stack at most three nouns.**
"The version of the family row" reads at once. "Family row version counter value" does not. Use `of`, `for` or `that` to unstack the nouns.
no reference file · onlymuse 2.12, thor 2.12

**77. Keep the subject, the verb and the articles. Never drop a fact, a number, a name or a condition to make a sentence shorter.**
A sentence without them makes the reader guess. A short sentence that lost a fact is wrong.
no reference file · onlymuse 2.13 and 2.16, thor 2.13 and 2.16

**78. One word has one meaning. Use the plain word that the app already uses.**
A second word for one thing makes the reader check whether it is the same thing. Write `use`, never `leverage`. Quote UI text exactly as the code spells it, such as `KIRIM ULANG`.
`apps/mobile/src/app/cek.tsx:59` · onlymuse 2.14 and 2.15, ulem 10

**79. Read each sentence aloud.**
A person who explains the thing to a teammate would say it in plain words. If they would not say it that way, write it again.
no reference file · goui 2.8, onlymuse 2.8

> [!note] Which text these rules cover
>
> - Rules 2 and 70 to 79 cover English text. That means code, names, comments, commits and docs.
> - Indonesian text in PRs, issues and the log follows rules 70, 72 and 75.
> - UI copy follows the hi-fi (rule 52).

**3. A name is a full word. A boolean reads as a question.**
`isNamed` needs no comment. `n` does. Hono's `c` and a loop's `i` keep their short names.
`apps/mobile/src/auth.ts:31` · goui 4, reader-hero 4

**81. A module-level copy string uses `UPPER_SNAKE`. Every other value uses camelCase.**
The capitals mark the strings to check against the hi-fi. Components and types use PascalCase.
`apps/mobile/src/app/cek.tsx:12` · safetyper AGENTS.md

**4. A number carries its unit in its name.**
`retryMs = 15_000` reads at once. A bare `25_000` makes the reader count zeros and guess the unit. An option that a library names keeps that name, such as `expiresIn`.
no reference file · goui 5, reader-hero 5

**5. Declare the narrowest parameter type. Check a value once, where it enters.**
A narrow type deletes the check inside the function. Values enter through the valibot schema and the session middleware.
`apps/api/src/member.ts:23` · ulem 1, onlymuse 6

**6. A state that means "loading" or "all" is a named value, never `null` or `undefined`.**
Two empty values with two meanings send every reader to a comment.
`apps/mobile/src/me.ts:6` (`"offline"`) · ulem 1

**7. Point at a type that exists before you write a new one.**
A copied type drifts from its source. Use `$inferSelect`, `InferOutput<typeof incomingSchema>` and `ReturnType`.
`apps/mobile/src/sync/engine.ts:4` · ulem 5

**8. An exported function declares its return type.**
The reader then learns the result from the signature. React components and one-line pass-throughs need none.
`apps/api/src/db/index.ts:13` · ulem 2

**9. Return early. The main path comes last. Keep each `if` one level deep.**
Each refusal returns at the top. The reader then finds the main work at the bottom.
`apps/api/src/member.ts:13` · ulem 3, goui 6

**10. A blank line groups a block of about five statements.**
Whitespace is the cheapest structure a file has. Count statements, not lines.
`apps/mobile/src/app/masuk.tsx:26` · ulem 16, goui 6

**11. A ternary fits on one line and never nests. Name a lookup table before you index it. Build a list with `if` and `push`.**
A wrapped or nested ternary hides the decision. The compiler checks the keys of a named map.
`apps/mobile/src/ui/Chip.tsx:6` · ulem 24, 25 and 26, goui 6

**12. Keep a function under 15 branch points.**
Each branch is one more path for a test to reach. Count `if`, `else if`, `for`, `while`, `case`, `catch`, `?:`, `&&`, `||` and `??`. Lower the count by removing work. Never move branches into a helper to lower it.
`apps/mobile/src/sync/engine.ts:27` (about 12) · ulem 19

**13. A comment is one line and gives a reason the code cannot show. Comment lines stay at most 1% of a file's code lines.**
Names and types say what the code does. A file may hold one comment line for each full 100 lines of code. A file under 100 lines may hold one. Code lines are the lines that are neither blank nor a comment. Each line of a doc comment (`/** */`) counts. A `// shortcut: <limit>, <when to upgrade>` line marks a known limit. It counts too. When a task touches a file, shorten its multi-line comments in the same task. Never write step narration, a banner or history.
`apps/api/src/hub.ts:3` · goui 3, reader-hero 3, onlymuse 3 (the 1% limit)

**14. Pull shared work into one function once two places do it.**
Two copies drift apart. Before you write a helper, ask one question. Would the code be harder to follow with the helper's body back where it runs? If not, do not write the helper.
no reference file · goui 7, reader-hero 7

**15. Import from the file that owns the code. Never write a barrel `index.ts`.**
A barrel hides where code lives. `db/index.ts` holds its own code and does not count as a barrel.
`apps/mobile/src/app/_layout.tsx:15` · ulem 12

**16. Keep `strict` on. Never write `any`. Write `as` only at an I/O boundary. Write `!` only for a fact the framework holds.**
A cast turns off the check that would find the bug. `res.json()` and a route param are I/O boundaries.
`apps/api/src/sync.ts:23` · ulem 5, safetyper AGENTS.md

**80. Prettier formats every file. Run it with `npm run format`.**
A formatter decides the layout. Review then ignores layout. The lead writes `.prettierrc` at the repo root with the options below. The lead then runs `npm run format` over the repo in one commit, right after story 1.3b. After that commit, an executor formats only the files it changed (rule 68).
`.prettierrc` (new) · keling `.prettierrc`, marknotes-cf `.prettierrc.mjs`

> [!example] Prettier options
> `printWidth: 120` and `trailingComma: "all"`
> `tabWidth: 2` and `semi: true`
> `singleQuote: false`
>
> keling gives `printWidth`, `trailingComma`, `tabWidth` and `semi`. marknotes-cf gives `singleQuote: false`. The code already uses double quotes.

---

## 2. API and Worker

**17. A handler declares `incomingSchema`, `Incoming` and `Outgoing`. Each return uses `satisfies Outgoing`.**
The phone calls the handler from code this file cannot see. `Outgoing` lists every JSON body that one handler can answer. Never name the types `Request` or `Response`.
`apps/api/src/families.ts:10` · ulem 7

> [!example] The contract
> `const incomingSchema = v.object({ name })`
> `type Incoming = v.InferOutput<typeof incomingSchema>`
> `return c.json({ familyId } satisfies Outgoing, 201)`

**18. Normalise a value in the valibot pipe, never by hand.**
The pipe trims and converts in one place. For example, `v.pipe(v.string(), v.trim(), v.minLength(1))`.
`apps/api/src/families.ts:11`, `apps/api/src/sync.ts:9` · ulem, rules that override style

**19. The session's membership decides the family, never the request. Another family's id answers 404.**
The code keeps families apart. The data layout does not. Every `/api/f/:familyId/*` route runs `signedIn` and `inFamily` first.
`apps/api/src/member.ts:22`, `apps/api/src/index.ts:16` · new (plan §5 and §6)

**20. An error body is `{ error: "snake_case" }` in English. The phone maps it to Indonesian copy.**
A machine reads the body. A person reads the screen.
`apps/api/src/families.ts:18` · ulem, writing a string

**21. One module owns each outside service. It owns the base URL, the credential, the timeout and the status check.**
A copied credential header drifts. WhatsApp or SMS (D8) and Expo Push (S2) each get one file. On the phone, `api.ts` owns the calls to our own API.
`apps/mobile/src/api.ts:4` · ulem 17, onlymuse 8

**22. Read bindings with `import { env } from "cloudflare:workers"`.**
Every file then reaches `DB` and `FamilyHub` the same way.
`apps/api/src/db/index.ts:1` · ulem, rules that override style

**23. The family hub holds sockets and stores nothing. The Worker pokes it after the commit. A failed poke only writes a log line.**
D1 already holds the truth. A phone catches up on its next pull. A poke must never fail a write.
`apps/api/src/hub.ts:3`, `apps/api/src/db/index.ts:29` · new

**24. Use the plugins and error codes of Better Auth. Never hand-roll a session, an OTP or a cookie.**
Better Auth already tests rate limits, expiry and attempts. Read the session with `auth.api.getSession`.
`apps/api/src/member.ts:14`, `apps/mobile/src/auth.ts:15` · new (plan §5.1)

**25. A `console.error` prefix names the thing and the step that did not happen.**
A reader who sees only the log must know where to look.
`apps/api/src/db/index.ts:34` · ulem 10

---

## 3. Data and D1

**26. Every family-scoped table has `family_id`, `version` and an index on both.**
The sync route reads `version > since` for one family. Without the index, D1 scans the whole table.
`apps/api/src/db/schema.ts:41` · new (plan §5)

**27. Every family write goes through `familyWrite`. It runs one D1 batch that bumps the family version and stamps each row.**
A batch is one transaction. The version orders every change. A lost poke then cannot drop a row.
`apps/api/src/db/index.ts:13` · new (plan §5)

**28. Filters and limits live in the SQL. Never `.filter()` rows after they arrive.**
A limit that runs first throws away the rows the filter wanted.
`apps/api/src/sync.ts:27` · ulem 18

**29. Check a rule that spans rows inside the same batch, or with a unique constraint.**
A check in the route can interleave with a later write. The unique `members.user_id` stops one account from joining two families.
`apps/api/src/db/schema.ts:29` · ulem, rules that override style

**30. Prefer the drizzle builder. Write raw SQL in lower case, one clause per line.**
Raw SQL is for a statement the builder cannot express. A short subquery may stay on one line.
`apps/api/src/db/index.ts:17` · ulem 11

**31. Change the schema in `schema.ts`, then run `npm run db:generate -w api`. Never edit a migration that a database already ran.**
Every deployed D1 database replays the migrations in order.
`apps/api/package.json` · new

---

## 4. Sync

**32. Poke, then pull. The hub sends only `{ v }`. The phone then pulls every row after its cursor.**
D1 decides the order. The phone never takes data from a socket message.
`apps/mobile/src/sync/engine.ts:23` · new (plan §5.2)

**33. One pull runs at a time. A poke during a pull queues one more pull.**
Twenty pokes must not start twenty pulls.
`apps/mobile/src/sync/engine.ts:77` · new

**34. A new synced table changes four places in one commit. They are the `Outgoing` of the sync route, `Rows`, `keys` and a test.**
A table that one place misses syncs nothing. Nothing reports the failure.
`apps/api/src/sync.ts:11`, `apps/mobile/src/sync/engine.ts:15` · new

**35. Screens read family data with `useLiveQuery` on `useFamily().collections`. A screen never fetches family data.**
A live query updates after each pull. A screen fetch goes stale on the next poke.
`apps/mobile/src/app/ruang.tsx:11` · new

**36. The phone imports API types with `import type`. The one runtime import is `apps/api/src/starter-rooms.ts`.**
A runtime import from `apps/api` pulls `cloudflare:workers` into Metro. `starter-rooms.ts` imports nothing. It holds the starter-room list that the API, `keluarga-baru.tsx` and `kit.tsx` share. Keep it free of imports.
`apps/mobile/src/sync/engine.ts:2` · new

**37. An optimistic write uses an id that the phone makes.**
The pending row and the synced row then share the id. Nothing needs reconciling.
no reference file (S2) · new (plan §5.2)

---

## 5. Mobile screens

**38. One route per file in `src/app`. The file name is the Indonesian path. Keep all other code outside `src/app`.**
expo-router treats every file there as a screen. Links show the path. The path stays Indonesian.
`apps/mobile/src/app/keluarga-baru.tsx` · `apps/mobile/AGENTS.md`

**39. The `Stack.Protected` screens in `_layout.tsx` decide who sees which screen. After a login, a screen refreshes state and never navigates.**
One file decides access. `refreshSession()` and `loadMe()` change the values that `Stack.Protected` reads.
`apps/mobile/src/app/_layout.tsx:50`, `apps/mobile/src/auth.ts:28` · new

**40. A module store read with `useSyncExternalStore` holds app-wide state. Context holds only a value that lives as long as one subtree.**
`me` lives as long as the app. The sync engine lives while one family is open. A provider holds it.
`apps/mobile/src/me.ts:25`, `apps/mobile/src/family.tsx:9` · new

**41. Every effect cleans up what it starts: timers, sockets and engines.**
A screen that unmounts must not keep a socket open or fire a timer.
`apps/mobile/src/app/cek.tsx:22` · new

**42. An async action sets a busy flag that disables its button. It sets one error string.**
A double tap must not send twice. One string shows one error at a time.
`apps/mobile/src/app/nama.tsx:26` · new

**43. Import app code through `@/`.**
Every file then has one import path, wherever the importer is.
`apps/mobile/src/app/_layout.tsx:15` · new

**44. Install packages with `npx expo install`. Read the SDK 58 docs before you use an Expo API. Never edit `ios/` or `android/`.**
Each Expo SDK changes its APIs. Expo generates the native folders.
`apps/mobile/AGENTS.md` · `apps/mobile/AGENTS.md`

**45. Metro runs on port 8090. Never use or stop port 8081.**
Another project's session owns 8081.
`apps/mobile/package.json` · new

---

## 6. UI kit and copy

**46. Screens build from `src/ui`. A new look goes into the kit first. `kit.tsx` then shows it.**
We compare the gallery with the hi-fi. Nobody compares a one-off look on a screen.
`apps/mobile/src/app/kit.tsx` · new

**47. Only `theme.ts` and `Gloss.tsx` hold raw colours.**
The tokens come from hi-fi page 9. A raw hex drifts from them unseen. `"transparent"` is fine anywhere.
`apps/mobile/src/ui/theme.ts:4` · new, onlymuse 8 for named colours

**48. Text uses the `type` scale and the `font` names. A screen never sets a raw font size.**
The Sederhana display mode (S2) swaps the scale in one place.
`apps/mobile/src/ui/theme.ts:44` · new

**49. Decide a style above the JSX. The JSX reads a name.**
A decision inside a render can repeat and disagree with its copy.
`apps/mobile/src/ui/Chip.tsx:14` · ulem 21 and 23, onlymuse 8

**50. Styles live in one `StyleSheet.create` at the bottom of the file.**
The reader finds every look in one place. An inline object is only for a value that changes on each render.
`apps/mobile/src/app/masuk.tsx:53` · new

**51. Never put an eyebrow, helper text or a secondary description on a screen.**
The label, the control and the content tell the user what they need. Keep error messages, empty states and an instruction the user must follow.
no reference file · the owner's UI rules

> [!danger] Not allowed
>
> - A small uppercase label above a heading, such as "FOTO".
> - A hint under a field, such as "opsional".
> - A muted line under a toggle or a row that explains it.

**52. Hi-fi copy stays exact. All UI copy is Indonesian. A screen's copy strings go at the top of its file.**
The lecturer compares screens with the hi-fi. Copy at the top of the file is easy to check.
`apps/mobile/src/app/cek.tsx:12`, `docs/illustrations/hifi/` · new

**53. An error uses one of four patterns.**
The person learns four looks once.
see the table · new, from the hi-fi

| Pattern     | When                         | Component                                   |
| ----------- | ---------------------------- | ------------------------------------------- |
| Inline      | a field or one action failed | `InlineError` in `ui/Field.tsx`             |
| Full screen | the flow cannot go on        | `ui/FullScreenError.tsx`                    |
| In place    | one item failed to send      | `ui/FailedNote.tsx`, ULANGI                 |
| Status      | the socket is down           | `Header connecting`, amber "Menghubungkan…" |

**54. Error copy says what did not happen, then what to do.**
"Link belum terkirim. Periksa internet, lalu coba lagi." gives both facts in two short sentences.
`apps/mobile/src/app/cek.tsx:12` · new

**55. Every control has a role, a label and a touch target of at least 44 px. `hitSlop` counts toward the 44 px.**
TalkBack reads the label. Older family members need large targets. An error uses `accessibilityRole="alert"`. A switch sets `accessibilityState`.
`apps/mobile/src/ui/Toggle.tsx:11` · new

---

## 7. Tests

| Level       | Tool                                                  | Runs                            |
| ----------- | ----------------------------------------------------- | ------------------------------- |
| API         | vitest in workerd (`@cloudflare/vitest-pool-workers`) | every route                     |
| Phone logic | `node:test`, `*.test.ts` beside the file              | pure functions, the sync engine |
| Screens     | the emulator, evidence in `docs/sprint-1/evidence/`   | every PR with screens           |

**56. An API test drives the real worker through `exports.default.fetch`. It mocks nothing.**
A test proves a contract, not a unit. Never put a flag, a branch or a header in `src/` for a test. The phone engine test is the one exception (see Accepted exceptions).
`apps/api/test/support.ts:4` · ulem 14, goui 8

**57. Build a fixture by driving the real endpoints.**
The fixture then tests the endpoint too. `signIn` walks the real OTP flow. Story 2.1 switches `seedFamily` to `POST /api/families`.
`apps/api/test/support.ts:12` · ulem 14

**58. A test name reads `given <situation>, <result>` in about 15 words or fewer.**
One failing name tells you what broke. You need not open the file.
`apps/api/test/families.test.ts:63` · ulem 15, goui 8

**59. A test has three blocks: set up, act, assert.**
The reader finds the one action at once. An `expect` never goes in the setup block.
`apps/api/test/families.test.ts:63` · ulem 16

**60. A test must be able to fail. Break `src/` on purpose and watch the test go red.**
An assertion that restates the code agrees with it, even when both are wrong. Assert what a caller receives, never a style.
no reference file · ulem 20, goui 8

**61. Every family route has four tests. They cover the happy path, a valibot reject (400), no session (401) and another family (404).**
The plan promises these four to the lecturer.
`apps/api/test/sync.test.ts` · new (how-we-work §2)

**62. Each test signs in with its own phone number.**
All tests share one D1. A shared number makes one test depend on another.
`apps/api/test/families.test.ts:15` · new

---

## 8. Docs and language

**63. Code, comments and commits use English. PRs, issues and the log use Indonesian. UI copy uses Indonesian.**
The lecturer reads the PRs and the log. Code keeps one language for every reader.
`docs/how-we-work.md` §6 · new

**64. Docs target Obsidian: callouts, tables and short lines. A code example fits in about 70 characters per line and a few lines.**
Wide blocks scroll sideways in the reading pane. Prefer inline code.
`docs/how-we-work.md` · new

**65. A comment or a doc describes the code as it is now.**
Words such as "no longer", "used to" and "until 1.2a" go stale on the day the change merges.
no reference file · reader-hero 3, onlymuse 3

---

## 9. Git and PRs

**66. Branch `s1/<story>-<slug>`. Commit `<task>: <what>` with `Refs #n`. Title a PR `<story> · <title>`.**
One format lets the log and the report link to every change.
`docs/how-we-work.md` §6 · new

**67. One commit per task. One PR per story. Merge with a merge commit.**
`main` then keeps every task commit.
`docs/how-we-work.md` §1 · new

**68. Touch only what the task needs. Format only the files you changed.**
Other agents edit this repo at the same time. A tidy-up elsewhere makes their diffs conflict. The format commit after story 1.3b is the one exception.
no reference file · goui 9, reader-hero 9

**69. Line count breaks a tie and nothing else.**
A named value that saves the reader time stays, even when it costs a line.
no reference file · goui 9, onlymuse 10

---

## Accepted exceptions

> [!note] These stay on purpose
>
> - `POST /api/families` writes without `familyWrite`. A new family starts at version 1. Nobody listens to it yet. `apps/api/src/families.ts:33`
> - React components declare no return type (rule 8). Their type is always a JSX element.
> - `apps/mobile/src/sync/engine.test.ts` fakes `WebSocket` and `fetch` (rule 56). The engine has no server inside `node:test`. No other test may use a fake.
> - `app/kit.tsx` is a dev route with sample copy. Rule 52 does not cover it.
> - Hono's `c` and drizzle's `t` keep their short names (rule 3).
> - The `guard` prop of `Stack.Protected` keeps its name (rule 2).

---

## Decided

> [!success] Decided on Thu 10 Dec 2026
>
> 1. A comment holds one line with a reason, at most 1% of a file's code lines (rule 13).
> 2. A helper starts at two places (rule 14).
> 3. Line count only breaks a tie (rule 69).
> 4. Prettier with `printWidth: 120` starts now. The lead runs it in one commit after story 1.3b (rule 80).
> 5. The stricter plain-English rules from onlymuse and thor apply now (rules 70 to 79).
> 6. Only the phone engine test may use fakes (Accepted exceptions).
> 7. Module-level copy strings use `UPPER_SNAKE` (rule 81).
> 8. `apps/api/src/starter-rooms.ts` holds the shared starter-room list (rule 36).
> 9. No lint scripts this sprint. The verifier checks the rules by hand.
> 10. `seedFamily` switches to `POST /api/families` in story 2.1 (rule 57).

---

## Where the code today breaks these rules

> [!warning] Findings, not fixes
> Each row names the rule. This page changed no code. Line numbers can move while other agents work.

| Where                                      | Rule   | What                                                             |
| ------------------------------------------ | ------ | ---------------------------------------------------------------- |
| `apps/mobile/src/app/keluarga-baru.tsx:68` | 51     | a muted line under each room. Check it against the M1 mock       |
| `apps/mobile/src/app/keluarga-baru.tsx:78` | 51     | helper text "Ruang bisa ditambah…"                               |
| `apps/mobile/src/app/keluarga-baru.tsx:13` | 14, 36 | room list copied from `families.ts:8` and `kit.tsx:15`           |
| `apps/mobile/src/ui/Gloss.tsx:55`          | 55     | small button is 32 px tall. `FailedNote.tsx:14` uses it          |
| `apps/mobile/src/app/kode.tsx:52`          | 9      | an `if` inside an `if`                                           |
| `apps/mobile/src/app/kode.tsx:90`          | 11, 49 | nested ternary inside the JSX                                    |
| `apps/mobile/src/ui/Field.tsx:16`          | 11     | nested ternary                                                   |
| `apps/mobile/src/ui/Header.tsx:29`         | 11     | nested ternary in JSX                                            |
| `apps/mobile/src/app/cek.tsx:69`           | 48     | raw font sizes, also `masuk.tsx:56` and `keluarga-baru.tsx:95`   |
| `apps/mobile/src/sync/engine.ts:99`        | 4      | `25_000` with no unit name, also `:110` and `cek.tsx:34`         |
| `apps/mobile/src/sync/engine.ts:13`        | 16     | `any`                                                            |
| `apps/mobile/src/sync/engine.ts:27`        | 8      | exported function with no return type                            |
| `apps/mobile/src/me.ts:6`                  | 6      | `undefined` and `null` mean two states                           |
| `apps/mobile/src/app/m.tsx:47`             | 13     | `eslint-disable` with no ESLint and no reason                    |
| `apps/mobile/src/app/_layout.tsx:48`       | 80     | indentation off by two spaces. The format commit fixes it        |
| `apps/api/src/families.ts:15`              | 17     | one `Outgoing` serves two handlers                               |
| 14 files, listed below                     | 13     | more comment lines than the 1% limit allows                      |
| `apps/api/src/families.ts:20`              | 2      | `survives`, also `web.tsx:49` (`lands`) and `auth.ts:9` (`sits`) |
| `apps/mobile/src/auth.ts:27`               | 2, 70  | `guards` and a semicolon, also `app/index.tsx:7` (`guards`)      |
| `apps/api/test/support.ts:24`              | 57, 65 | raw-SQL fixture and an old comment. Story 2.1 fixes it           |
| `apps/api/test/socket.test.ts:10`          | 59     | `expect` in the setup block, also `:47`                          |
| `apps/api/test/auth.test.ts:23`            | 14     | repeats the search in `codeFrom`                                 |
| `apps/api/test/families.test.ts:74`        | 3      | `bodys`                                                          |

> [!info] Files over the comment limit
> Each of these files may hold one comment line.
>
> - API: `src/member.ts` (2), `src/families.ts` (2), `src/web.tsx` (3), `src/invite.ts` (2), `src/members.ts` (2)
> - API: `src/db/index.ts` (5), `src/auth.ts` (2), `src/sync.ts` (2), `test/support.ts` (2)
> - Phone: `ui/theme.ts` (3), `app/m.tsx` (2), `sync/engine.ts` (5), `auth.ts` (5), `phone.ts` (3)

> [!tip] Cost to adopt now
> Most findings are one-line fixes in files that a later story touches anyway. The comment limit touches 14 files. Rule 13 shortens them when a task opens each file. Rule 51 on `keluarga-baru.tsx` needs your call against the mock first.
