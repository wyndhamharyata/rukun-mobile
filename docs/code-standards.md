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
> - Rule numbers never change. A new rule takes the next free number. Inside a section, numbers can run out of order. Section 0 holds the Words table and the Function verbs table.

> [!tip] At a glance: the twelve that matter most
>
> 1. **The session decides the family.** Another family's id answers 404. (rule 19)
> 2. **Every family write goes through `writeFamily`.** (rule 27)
> 3. **A handler declares `incomingSchema`, `Incoming` and `Outgoing`.** (rule 17)
> 4. **Screens read family data through live queries,** never through a fetch. (rule 35)
> 5. **Only `theme.ts` and `Gloss.tsx` hold raw colours.** (rule 47)
> 6. **No eyebrows, helper text or secondary descriptions.** (rule 51)
> 7. **Hi-fi copy stays exact.** UI copy is Indonesian. Code is English. (rules 52, 63)
> 8. **Every error uses one of the four patterns.** (rule 53)
> 9. **Tests drive the real worker.** A test name reads "given …, …". (rules 56, 58)
> 10. **Plain words, active voice, one fact per sentence.** (rules 2, 72, 73)
> 11. **A function name starts with a verb from the table. Each verb has one meaning.** (rule 83)
> 12. **Blank lines show the blocks: around control flow, after declarations, above the last return.** (rules 84 to 86)

---

## 0. Words and verbs

**82. One thing has one name everywhere. The table below lists the names.**
A second name for one thing makes the reader check whether it is the same thing. Code uses the English word. The UI uses the Indonesian word.
`apps/mobile/src/invite.ts` · goui Words, onlymuse Words

| Word          | Means                                                                                | UI             |
| ------------- | ------------------------------------------------------------------------------------ | -------------- |
| Family        | One family. An account belongs to at most one.                                       | Keluarga       |
| Member        | One person's row in a family. A member may have no account yet.                      | Anggota        |
| Admin         | The member who created the family.                                                   | ADMIN          |
| Account       | A Better Auth user. Code calls it `user`.                                            |                |
| Joined        | A member with an account.                                                            | BERGABUNG      |
| Invited       | A member with no account yet.                                                        | DIUNDANG       |
| No app        | A member who gets reminders over WhatsApp. Code calls it `noApp`.                    | TANPA APLIKASI |
| Display       | How big the app draws for a member: `standard` or `simple`.                          | Tampilan       |
| Room          | One chat room of a family.                                                           | Ruang          |
| Task          | A message turned into a job for one member, with a due day.                          | Tugas          |
| News          | The admin's messages from every room, shown in Sederhana.                            | Kabar          |
| Push token    | The Expo token of one device. The API sends task pushes to it.                       |                |
| Starter rooms | The three rooms a new family can start with.                                         |                |
| Invite code   | The six characters that let an account join a family.                                | Kode undangan  |
| Invite link   | `https://rukun.mwyndham.dev/j/<invite code>`                                         | Link undangan  |
| Claim         | An account takes a member row, or adds a new one, through an invite code.            | INI SAYA       |
| Held invite   | An invite code that the phone keeps while the person logs in.                        |                |
| Login code    | The six digits that Better Auth makes. Better Auth calls it OTP. Our names never do. | Kode           |
| Login link    | `https://rukun.mwyndham.dev/m#<number>-<login code>`                                 | Link masuk     |
| Version       | The change counter of a family. Each family write raises it and stamps its rows.     |                |
| Cursor        | The last version that a phone pulled.                                                |                |
| Poke          | The `{ v }` message that the hub sends after a write.                                |                |
| Pull          | One `GET /sync?since=<cursor>` from the phone.                                       |                |
| Hub           | The Durable Object of a family. It holds the sockets and stores nothing.             |                |
| Sync engine   | The phone code that pulls after each poke and fills the collections.                 | Menghubungkan… |

In a file that handles both an invite code and a login code, name each one in full. Inside a file that handles one kind, `code` is fine.

**83. A function name starts with a verb. Each verb has one meaning.**
The verb tells the reader what the call costs and what it changes. The table lists the verbs.
`apps/mobile/src/invite.ts` · goui Function verbs, onlymuse Function verbs, mhwilds 2

| Verb               | Means                                                                     | Examples                                       |
| ------------------ | ------------------------------------------------------------------------- | ---------------------------------------------- |
| `read`             | Reads a value from state, a store, D1, a request or a response.           | `readPreview`, `readHeldInvite`, `readRefusal` |
| `fetch`            | Gets data over the network and returns it.                                | `fetchInvite`, `fetchSync`                     |
| `load`             | Gets data over the network and keeps it in a store.                       | `loadMe`, `loadSession`                        |
| `call`             | Sends one request to our API or to Better Auth and returns the answer.    | `callApi`, `callAuth`                          |
| `find`             | Looks up one item that may be missing.                                    | `findFamilyByCode`, `findOtherFamilyName`      |
| `to`               | Converts one value into another and reads nothing else.                   | `toE164`, `toInitials`, `toLoginLink`          |
| `parse`            | Reads a value from text. It returns `undefined` for text it cannot read.  | `parseLoginLink`                               |
| `create`           | Makes a new object, row or value that the caller owns.                    | `createFamilySync`, `createInviteCode`         |
| `write`            | Writes rows in one batch: to D1 on the API, to a collection on the phone. | `writeFamily`, `write` in `createTable`        |
| `add`              | Puts one item into a list.                                                | `addMember`                                    |
| `set`              | Changes one value.                                                        | `setCreated`                                   |
| `hold`, `forget`   | Keeps a value for a later screen, or drops a value that a store keeps.    | `holdInvite`, `forgetInvite`, `forgetMe`       |
| `show`             | Puts one state of a screen on display.                                    | `showError`, `showOffline`                     |
| `wait`             | Resolves after a time or an event.                                        | `waitForPulls`                                 |
| `send`             | Asks another service to deliver a message.                                | `sendLoginCode`, Better Auth's `sendOtp`       |
| `is`, `has`, `was` | Answers yes or no.                                                        | `isNamed`, `wasCreated`                        |

- A verb from the Words table names that action: `claim`, `poke`, `pull`.
- Better Auth's verbs keep their names: `signIn`, `signOut`, `verify`.
- A screen's event handler is named for what the person does: `pick`, `share`, `resend`, `typeName`.
- React components, hooks (`use…`) and Hono middleware keep their own forms. A middleware is named for the condition it checks: `signedIn`, `inFamily`.

---

## 1. Plain English and general TypeScript

**1. Write for the reader. This rule breaks every tie between the rules below.**
Judge code by the time another person needs to understand it. A reader holds about four things in mind at once.
no reference file · goui 1, reader-hero 1, onlymuse 1

**2. Use plain words in code, names, comments, docs and commits.**
A metaphor makes the reader translate. Never write these words or their other forms: `bail`, `absent`, `no-op`, `falls through`, `survives`, `lands`, `leaves`, `invariant`, `gap`, `sits` (for placement), `minted`, `guard`, `adds`, `call site`, `gate`, `cut` (for a branch), `shape`, `spike`, `freeze`, `outrank`, `seam`, `surface` (as a noun), `load-bearing`, `carries the weight`, `honest` or `lie` (about code), `earns its place`, `holds the contract`, `clearing`, `landed`, `read better`, `frozen`, `the heart of the change` and the opener "Worth …ing?". A name never holds one of them. Name a thing by what it does: `isMissing`, never `isAbsent`. A name that a library owns keeps its spelling. "Add" as a button label or an action name is fine.
`apps/api/src/db/index.ts` · ulem 10, goui 2.1 and 2.2, onlymuse 2.1 and 2.2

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
`apps/mobile/src/app/check-whatsapp.tsx` · onlymuse 2.14 and 2.15, ulem 10

**79. Read each sentence aloud.**
A person who explains the thing to a teammate would say it in plain words. If they would not say it that way, write it again.
no reference file · goui 2.8, onlymuse 2.8

> [!note] Which text these rules cover
>
> - Rules 2 and 70 to 79 cover English text. That means code, names, comments, commits and docs.
> - Indonesian text in PRs, issues and the log follows rules 70, 72 and 75.
> - UI copy follows the hi-fi (rule 52).

**3. A name is a full word. A boolean reads as a question.**
`isNamed` needs no comment. `n` does. A long name is fine. Use `min` and `max` for limits. Use `first` and `last` for a range that includes both ends. Hono's `c` and a loop's `i` keep their short names.
`apps/mobile/src/auth.ts` · goui 4, reader-hero 4

**81. A module-level copy string uses `UPPER_SNAKE`. Every other value uses camelCase.**
The capitals mark the strings to check against the hi-fi. Components and types use PascalCase.
`apps/mobile/src/app/check-whatsapp.tsx` · safetyper AGENTS.md

**4. A number carries its unit in its name.**
`retryMs = 15_000` reads at once. A bare `25_000` makes the reader count zeros and guess the unit. An option that a library names keeps that name, such as `expiresIn`. Put parentheses around mixed operators when the order is not obvious.
no reference file · goui 5, reader-hero 5

**5. Declare the narrowest parameter type. Check a value once, where it enters.**
A narrow type deletes the check inside the function. Values enter through the valibot schema and the session middleware.
`apps/api/src/member.ts` · ulem 1, onlymuse 6

**6. A state that means "loading" or "all" is a named value, never `null` or `undefined`.**
Two empty values with two meanings send every reader to a comment.
`apps/mobile/src/me.ts` (`"offline"`) · ulem 1

**7. Point at a type that exists before you write a new one.**
A copied type drifts from its source. Use `$inferSelect`, `InferOutput<typeof incomingSchema>` and `ReturnType`.
`apps/mobile/src/sync/engine.ts` · ulem 5

**8. An exported function declares its return type.**
The reader then learns the result from the signature. React components and one-line pass-throughs need none.
`apps/api/src/db/index.ts` · ulem 2

**9. A function runs in three parts. It sets up its values, checks them with early returns, then does its main work.**
The main path comes last, never inside an `if`. Never nest an `if` inside an `if` when an early return, a named condition or an `else if` can say the same.
`apps/api/src/member.ts` · ulem 3, goui 6

**10. A blank line groups a block of about five statements.**
Whitespace is the cheapest structure a file has. Count statements, not lines.
`apps/mobile/src/app/login.tsx` · ulem 16, goui 6

**11. A ternary fits on one line and never nests. Name a lookup table before you index it. Build a list with `if` and `push`.**
A wrapped or nested ternary hides the decision. The compiler checks the keys of a named map.
`apps/mobile/src/ui/Chip.tsx` · ulem 24, 25 and 26, goui 6

**84. Control flow is its own block.**
An `if`, a loop, a `switch` or a `try` of more than one line has a blank line above and below it. The exception is a block that opens or closes its parent block. A run of one-line early returns stays together.
`apps/api/src/invite.ts` · goui 6, onlymuse 7, thor 7, mhwilds 4

**85. Declare, then use.**
A run of declarations has a blank line between it and the statements around it. Inside the run, the inputs come first. The values worked out from them come next. Inside a test, rule 59 sets the blocks instead: set up, act, assert.
`apps/mobile/src/app/login-code.tsx` · goui 6, onlymuse 7, mhwilds 4

**86. A function of more than three lines has a blank line above its last `return`.**
The reader then finds the result at once. A run of early returns keeps its own blank line above the run.
`apps/api/src/members.ts` · goui 6, onlymuse 7, mhwilds 4

**87. Name a compound condition before you test it.**
`const canJoin = code.length === 6 && !saving` reads as one fact. The bare `&&` inside the `if` makes the reader work it out.
no reference file · goui 6, onlymuse 7, mhwilds 4

**88. One statement per line.**
Two statements on one line hide the second one.
no reference file · mhwilds 4

**89. A helper inside a function that two places call moves to the top level, with its inputs as parameters.**
A nested helper hides what it reads. A screen's event handler stays in the component. So does a helper that reads the screen's state or its setters.
no reference file · goui 7, onlymuse 8

**90. A parameter changes a detail of the same job. It never swaps the job.**
A flag that swaps the job hides two functions in one. Split the function. Give no default to a value that a caller must choose.
no reference file · thor form of the code, mhwilds 5

**91. Use `startsWith`, `indexOf`, `slice` and `split` before a regex.**
A regex makes the reader decode it. Keep a regex for a real pattern, such as the phone number rule.
`apps/mobile/src/phone.ts` · goui 6, onlymuse 7

**92. A file holds at most 350 lines.**
A longer file holds more than one job. Split it by job.
no reference file · onlymuse Format, thor Format

**12. Keep a function under 15 branch points.**
Each branch is one more path for a test to reach. Count `if`, `else if`, `for`, `while`, `case`, `catch`, `?:`, `&&`, `||` and `??`. Lower the count by removing work. Never move branches into a helper to lower it.
`apps/mobile/src/sync/engine.ts` (about 12) · ulem 19

**13. A comment is one line and gives a reason the code cannot show. Comment lines stay at most 1% of a file's code lines.**
Names and types say what the code does. A file may hold one comment line for each full 100 lines of code. A file under 100 lines may hold one. Code lines are the lines that are neither blank nor a comment. Each line of a doc comment (`/** */`) counts. A `// shortcut: <limit>, <when to upgrade>` line marks a known limit. It counts too. When a task touches a file, shorten its multi-line comments in the same task. Never write step narration, a banner or history. A comment never excuses a patch. "In case", "just to be safe" and "works around" mean the cause is still unfound. Fix the value where it goes wrong. A known bug is never a `shortcut:`.
`apps/api/src/hub.ts` · goui 3, reader-hero 3, onlymuse 3 (the 1% limit)

**14. Pull shared work into one function once two places do it.**
Two copies drift apart. Before you write a helper, ask one question. Would the code be harder to follow with the helper's body back where it runs? If not, do not write the helper.
no reference file · goui 7, reader-hero 7

**15. Import from the file that owns the code. Never write a barrel `index.ts`.**
A barrel hides where code lives. `db/index.ts` holds its own code and does not count as a barrel.
`apps/mobile/src/app/_layout.tsx` · ulem 12

**16. Keep `strict` on. Never write `any`. Write `as` only at an I/O boundary. Write `!` only for a fact the framework holds.**
A cast turns off the check that would find the bug. `res.json()` and a route param are I/O boundaries.
`apps/api/src/sync.ts` · ulem 5, safetyper AGENTS.md

**80. Prettier formats every file. Run it with `npm run format`.**
A formatter decides the layout. Review then ignores layout. `.prettierrc` at the repo root holds the options below. `.prettierignore` skips generated files and `docs/illustrations`. An executor formats only the files it changed (rule 68).
`.prettierrc` · keling `.prettierrc`, marknotes-cf `.prettierrc.mjs`

> [!example] Prettier options
> `printWidth: 120` and `trailingComma: "all"`
> `tabWidth: 2` and `semi: true`
> `singleQuote: false`
>
> keling gives `printWidth`, `trailingComma`, `tabWidth` and `semi`. marknotes-cf gives `singleQuote: false`. The code already uses double quotes.

---

## 2. API and Worker

**17. A handler declares `incomingSchema`, `Incoming` and `Outgoing`. Each return uses `satisfies Outgoing`.**
The phone calls the handler from code this file cannot see. `Outgoing` lists every JSON body that one handler can answer. A handler that answers only 204 needs no `Outgoing`. In a file with more than one handler, the action prefixes each name: `createSchema`, `CreateOutgoing`. Never name the types `Request` or `Response`.
`apps/api/src/families.ts` · ulem 7

> [!example] The contract
> `const incomingSchema = v.object({ name })`
> `type Incoming = v.InferOutput<typeof incomingSchema>`
> `return c.json({ familyId } satisfies Outgoing, 201)`

**18. Normalise a value in the valibot pipe, never by hand.**
The pipe trims and converts in one place. For example, `v.pipe(v.string(), v.trim(), v.minLength(1))`.
`apps/api/src/families.ts`, `apps/api/src/sync.ts` · ulem, rules that override style

**19. The session's membership decides the family, never the request. Another family's id answers 404.**
The code keeps families apart. The data layout does not. Every `/api/f/:familyId/*` route runs `signedIn` and `inFamily` first.
`apps/api/src/member.ts`, `apps/api/src/index.ts` · new (plan §5 and §6)

**20. An error body is `{ error: "snake_case" }` in English. The phone maps it to Indonesian copy.**
A machine reads the body. A person reads the screen.
`apps/api/src/families.ts` · ulem, writing a string

**21. One module owns each outside service. It owns the base URL, the credential, the timeout and the status check.**
A copied credential header drifts. WhatsApp or SMS (D8) and Expo Push (S2) each get one file. On the phone, `api.ts` owns the calls to our own API.
`apps/mobile/src/api.ts` · ulem 17, onlymuse 8

**22. Read bindings with `import { env } from "cloudflare:workers"`.**
Every file then reaches `DB` and `FamilyHub` the same way.
`apps/api/src/db/index.ts` · ulem, rules that override style

**23. The family hub holds sockets and stores nothing. The Worker pokes it after the commit. A failed poke only writes a log line.**
D1 already holds the truth. A phone catches up on its next pull. A poke must never fail a write.
`apps/api/src/hub.ts`, `apps/api/src/db/index.ts` · new

**24. Use the plugins and error codes of Better Auth. Never hand-roll a session, an OTP or a cookie.**
Better Auth already tests rate limits, expiry and attempts. Read the session with `auth.api.getSession`.
`apps/api/src/member.ts`, `apps/mobile/src/auth.ts` · new (plan §5.1)

**25. A `console.error` prefix names the thing and the step that did not happen.**
A reader who sees only the log must know where to look.
`apps/api/src/db/index.ts` · ulem 10

---

## 3. Data and D1

**26. Every family-scoped table has `family_id`, `version` and an index on both.**
The sync route reads `version > since` for one family. Without the index, D1 scans the whole table.
`apps/api/src/db/schema.ts` · new (plan §5)

**27. Every family write goes through `writeFamily`. It runs one D1 batch that bumps the family version and stamps each row.**
A batch is one transaction. The version orders every change. A lost poke then cannot drop a row.
`apps/api/src/db/index.ts` · new (plan §5)

**28. Filters and limits live in the SQL. Never `.filter()` rows after they arrive.**
A limit that runs first throws away the rows the filter wanted.
`apps/api/src/sync.ts` · ulem 18

**29. Check a rule that spans rows inside the same batch, or with a unique constraint.**
A check in the route can interleave with a later write. The unique `members.user_id` stops one account from joining two families.
`apps/api/src/db/schema.ts` · ulem, rules that override style

**30. Prefer the drizzle builder. Write raw SQL in lower case, one clause per line.**
Raw SQL is for a statement the builder cannot express. A short subquery may stay on one line.
`apps/api/src/db/index.ts` · ulem 11

**31. Change the schema in `schema.ts`, then run `npm run db:generate -w api`. Never edit a migration that a database already ran.**
Every deployed D1 database replays the migrations in order.
`apps/api/package.json` · new

---

## 4. Sync

**32. Poke, then pull. The hub sends only `{ v }`. The phone then pulls every row after its cursor.**
D1 decides the order. The phone never takes data from a socket message.
`apps/mobile/src/sync/engine.ts` · new (plan §5.2)

**33. One pull runs at a time. A poke during a pull queues one more pull.**
Twenty pokes must not start twenty pulls.
`apps/mobile/src/sync/engine.ts` · new

**34. A new synced table changes four places in one commit. They are the `Outgoing` of the sync route, `Rows`, `keys` and a test.**
A table that one place misses syncs nothing. Nothing reports the failure.
`apps/api/src/sync.ts`, `apps/mobile/src/sync/engine.ts` · new

**35. Screens read family data with `useLiveQuery` on `useFamily().collections`. A screen never fetches family data.**
A live query updates after each pull. A screen fetch goes stale on the next poke.
`apps/mobile/src/app/rooms.tsx` · new

**36. The phone imports API types with `import type`. The one runtime import is `apps/api/src/starter-rooms.ts`.**
A runtime import from `apps/api` pulls `cloudflare:workers` into Metro. `starter-rooms.ts` imports nothing. It holds the starter-room list that the API, `new-family.tsx` and `kit.tsx` share. Keep it free of imports.
`apps/mobile/src/sync/engine.ts` · new

**37. An optimistic write uses an id that the phone makes.**
The pending row and the synced row then share the id. Nothing needs reconciling.
no reference file (S2) · new (plan §5.2)

---

## 5. Mobile screens

**38. One route per file in `src/app`. The file name is the English path. Keep all other code outside `src/app`.**
expo-router treats every file there as a screen. `/j` and `/m` keep their short paths, because people see them in shared links.
`apps/mobile/src/app/new-family.tsx` · `apps/mobile/AGENTS.md`

**39. The `Stack.Protected` screens in `_layout.tsx` decide who sees which screen. After a login, a screen refreshes state and never navigates.**
One file decides access. `loadSession()` and `loadMe()` change the values that `Stack.Protected` reads.
`apps/mobile/src/app/_layout.tsx`, `apps/mobile/src/auth.ts` · new

**40. A module store read with `useSyncExternalStore` holds app-wide state. Context holds only a value that lives as long as one subtree.**
`me` lives as long as the app. The sync engine lives while one family is open. A provider holds it.
`apps/mobile/src/me.ts`, `apps/mobile/src/family.tsx` · new

**41. Every effect cleans up what it starts: timers, sockets and engines.**
A screen that unmounts must not keep a socket open or fire a timer.
`apps/mobile/src/app/check-whatsapp.tsx` · new

**42. An async action sets a busy flag that disables its button. It sets one error string.**
A double tap must not send twice. One string shows one error at a time.
`apps/mobile/src/app/name.tsx` · new

**43. Import app code through `@/`.**
Every file then has one import path, wherever the importer is.
`apps/mobile/src/app/_layout.tsx` · new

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
`apps/mobile/src/ui/theme.ts` · new, onlymuse 8 for named colours

**48. Text uses the `type` scale and the `font` names. A screen never sets a raw font size.**
The Sederhana display mode (S2) swaps the scale in one place.
`apps/mobile/src/ui/theme.ts` · new

**49. Decide a style above the JSX. The JSX reads a name.**
A decision inside a render can repeat and disagree with its copy.
`apps/mobile/src/ui/Chip.tsx` · ulem 21 and 23, onlymuse 8

**50. Styles live in one `StyleSheet.create` at the bottom of the file.**
The reader finds every look in one place. An inline object is only for a value that changes on each render.
`apps/mobile/src/app/login.tsx` · new

**51. Never put an eyebrow, helper text or a secondary description on a screen.**
The label, the control and the content tell the user what they need. Keep error messages, empty states and an instruction the user must follow.
no reference file · the owner's UI rules

> [!danger] Not allowed
>
> - A small uppercase label above a heading, such as "FOTO".
> - A hint under a field, such as "opsional".
> - A muted line under a toggle or a row that explains it.

**52. Hi-fi copy stays exact. All UI copy is Indonesian. Sentences and copy that one screen uses twice go at the top of its file.**
The lecturer compares screens with the hi-fi. Copy at the top of the file is easy to check. A short label that one control uses once may stay in the JSX.
`apps/mobile/src/app/check-whatsapp.tsx`, `docs/illustrations/hifi/` · new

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
`apps/mobile/src/app/check-whatsapp.tsx` · new

**55. Every control has a role, a label and a touch target of at least 44 px. `hitSlop` counts toward the 44 px.**
TalkBack reads the label. Older family members need large targets. An error uses `accessibilityRole="alert"`. A switch sets `accessibilityState`.
`apps/mobile/src/ui/Toggle.tsx` · new

---

## 7. Tests

| Level       | Tool                                                                   | Runs                            |
| ----------- | ---------------------------------------------------------------------- | ------------------------------- |
| API         | vitest in workerd (`@cloudflare/vitest-pool-workers`)                  | every route                     |
| Phone logic | `node:test`, `*.test.ts` beside the file                               | pure functions, the sync engine |
| Screens     | the emulator or the web build, evidence in `docs/sprint-<n>/evidence/` | every PR with screens           |

**56. An API test drives the real worker through `exports.default.fetch`. It mocks nothing.**
A test proves a contract, not a unit. Never put a flag, a branch or a header in `src/` for a test. The phone engine test is the one exception (see Accepted exceptions).
`apps/api/test/support.ts` · ulem 14, goui 8

**57. Build a fixture by driving the real endpoints.**
The fixture then tests the endpoint too. `signIn` walks the real OTP flow. `createFamily` calls `POST /api/families`.
`apps/api/test/support.ts` · ulem 14

**58. A test name reads `given <situation>, <result>` in about 15 words or fewer.**
One failing name tells you what broke. You need not open the file.
`apps/api/test/families.test.ts` · ulem 15, goui 8

**59. A test has three blocks: set up, act, assert.**
The reader finds the one action at once. An `expect` never goes in the setup block.
`apps/api/test/families.test.ts` · ulem 16

**60. A test must be able to fail. Break `src/` on purpose and watch the test go red.**
An assertion that restates the code agrees with it, even when both are wrong. Assert what a caller receives, never a style.
no reference file · ulem 20, goui 8

**61. Every family route has four tests. They cover the happy path, a valibot reject (400), no session (401) and another family (404).**
The plan promises these four to the lecturer.
`apps/api/test/sync.test.ts` · new (how-we-work §2)

**62. Each test signs in with its own phone number.**
All tests share one D1. A shared number makes one test depend on another.
`apps/api/test/families.test.ts` · new

---

## 8. Docs and language

**63. Indonesian lives only in PR and issue descriptions and in UI copy. Code is English: names, routes, data values, comments, logs, test names, test data and commits.**
The lecturer reads the PRs. Code keeps one language for every reader. A test that checks UI copy quotes the copy. The sprint plan, the log and the evidence notes are Indonesian today.
`docs/how-we-work.md` §6 · new

**64. Docs target Obsidian: callouts, tables and short lines. A code example fits in about 70 characters per line and a few lines.**
Wide blocks scroll sideways in the reading pane. Prefer inline code.
`docs/how-we-work.md` · new

**65. A comment or a doc describes the code as it is now.**
Words such as "no longer", "used to" and "until 1.2a" go stale on the day the change merges. A comment never names a PR, an issue or a conversation.
no reference file · reader-hero 3, onlymuse 3

---

## 9. Git and PRs

**66. Branch `s<sprint>/<story>-<slug>`. Commit `<task>: <what>` with `Refs #n`. Title a PR `<story> · <title>`.**
One format lets the log and the report link to every change.
`docs/how-we-work.md` §6 · new

**67. One commit per task. One PR per story. Merge with a merge commit.**
`main` then keeps every task commit.
`docs/how-we-work.md` §1 · new

**68. Touch only what the task needs. Format only the files you changed.**
Other agents edit this repo at the same time. A tidy-up elsewhere makes their diffs conflict. The standards PR that formatted the whole repo is the one exception.
no reference file · goui 9, reader-hero 9

**69. Line count breaks a tie and nothing else.**
A named value that saves the reader time stays, even when it costs a line.
no reference file · goui 9, onlymuse 10

---

## Accepted exceptions

> [!note] These stay on purpose
>
> - `POST /api/families` writes without `writeFamily`. A new family starts at version 1. Nobody listens to it yet. `apps/api/src/families.ts`
> - React components declare no return type (rule 8). Their type is always a JSX element.
> - `apps/mobile/src/sync/engine.test.ts` fakes `WebSocket` and `fetch` (rule 56). The engine has no server inside `node:test`.
> - `apps/api/test/push.test.ts` spies on `fetch` to Expo Push (rule 56). A test must never reach a real device. No other test may use a fake.
> - `withSession` in `sync/engine.ts` repeats the cookie choice of `api.ts` (rule 14). The engine takes the cookie as an option, so `node:test` runs it without Better Auth.
> - A push token belongs to the account that last sent it. A device then follows whoever signed in on it.
> - `app/kit.tsx` is a dev route with sample copy. Rule 52 does not cover it.
> - Hono's `c` and drizzle's `t` keep their short names (rule 3).
> - The `guard` prop of `Stack.Protected` keeps its name (rule 2).
> - The column helpers in `apps/api/src/db/schema.ts` take the name of the column they make, such as `createdAt()`, the way drizzle's own `text()` and `integer()` do (rule 83).
> - Hi-fi copy wins over rule 51. The room lines and the note on 01 stay. The member lines and the note on 02 stay. The option lines on 03 stay.
> - `docs/illustrations` stays out of Prettier. Prettier would reflow the hand-set HTML that `render.sh` turns into PNG files.

---

## Decided

> [!success] Decided on Thu 10 Dec 2026
>
> 1. A comment holds one line with a reason, at most 1% of a file's code lines (rule 13).
> 2. A helper starts at two places (rule 14).
> 3. Line count only breaks a tie (rule 69).
> 4. Prettier with `printWidth: 120` starts now. One commit formats the whole repo (rule 80).
> 5. The stricter plain-English rules from onlymuse and thor apply now (rules 70 to 79).
> 6. Only the phone engine test may use fakes (Accepted exceptions).
> 7. Module-level copy strings use `UPPER_SNAKE` (rule 81).
> 8. `apps/api/src/starter-rooms.ts` holds the shared starter-room list (rule 36).
> 9. No lint scripts this sprint. The verifier checks the rules by hand.
> 10. `createFamily` switches to `POST /api/families` in story 2.1 (rule 57).

---

## Where the code today breaks these rules

> [!warning] Known and kept
>
> - `POST /rooms` checks the name before it writes (rule 29). Two adds of one name at the same moment both answer 201. The unique index keeps one row.

> [!success] The Sprint 2 audit fixed the rest
>
> - Prettier formatted the Sprint 2 docs (rule 80).
> - Sederhana sizes come from `type` through `toScaled` (rule 48). `theme.ts` holds every new colour (rule 47).
> - The new kit pieces show in `kit.tsx` (rule 46).
> - `useMember` and `toFontScale` replace the copies on each screen. `due.ts` imports `time.ts` (rule 14).
> - Every family route has its four tests. Fixtures use the real endpoints. Each test acts once (rules 57, 59 and 61).
> - Test names and comments use active verbs and name no story (rules 65 and 73).
> - Function names use the verb table (rule 83). Code names use English: `news`, `Standard` (rule 63).
