# How we work

> [!abstract] At a glance
>
> - **One PR per user story, one commit per 1-SP task.** Each task is a GitHub issue, and the PR closes them.
> - **The board shows the sprint.** [Rukun](https://github.com/users/wyndhamharyata/projects/2) holds every issue with its status (Todo, In Progress, In review, Done), its sprint and its story points. It shows issues only; a PR shows as the linked PR on its issue's card. Every PR closes at least one issue, so work outside the backlog gets a `T` issue labelled `teknis` first. An issue moves to In Progress when work on it starts, and to In review when its PR opens. Each move sets both the issue's own status and its board card. Merging closes the issue, which sets both to Done.
> - **I make the proof:**
>   - types and API tests, also run by GitHub Actions
>   - an emulator run on the local backend
>   - an evidence table, a hi-fi vs emulator collage, and a video
>   - a ponytail self-review
> - **You make the call:** read the diff and the evidence, walk "Cara mencoba" on the emulator, then comment "Approved" on the PR and merge it. GitHub does not let you approve your own PR. Merge from the bottom of the stack, and delete each merged branch so GitHub moves the next PR onto `main`.
> - **After a merge,** I deploy the dev stage and write the day's log.
> - **Subagents write most of the code.** Executors run DeepSeek V4.1 Flash at low effort and work in parallel. An Opus 5.5 subagent or I verify each result. See §1b.

![How one user story gets done](img/workflow.png)

---

## 1. Who does what

| Step                                                                         | Me                                   | You                                         |
| ---------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------- |
| Issues, branch, shared contract                                              | ✅                                   |                                             |
| Code and API tests                                                           | through executor subagents (§1b)     |                                             |
| `npm run check`, max 3 rounds                                                | ✅                                   |                                             |
| Start the emulator, Metro and the local API, each in a Rex pane next to mine | ✅                                   | watch them                                  |
| Wipe app data or uninstall the app                                           | only after you say so                | ✅ say so                                   |
| Evidence: table, collage, video                                              | ✅                                   |                                             |
| ponytail-review, then fix                                                    | ✅                                   |                                             |
| Open the PR                                                                  | ✅                                   |                                             |
| Read the diff and the evidence                                               |                                      | ✅                                          |
| Walk "Cara mencoba" on the emulator                                          |                                      | ✅                                          |
| Tick the boxes under **Selesai jika** in each issue                          |                                      | ✅                                          |
| Comment "Approved" and merge                                                 |                                      | ✅ (merge commit, so the task commits stay) |
| Deploy the dev stage, smoke check, `log.md`                                  | ✅                                   |                                             |
| Deploy production                                                            | only at sprint end, after you say go | ✅ go                                       |

> [!danger] Things I never do
>
> - Push to `main`. The one exception is the first commit, which holds these docs. `main` is protected now, so every change goes through a PR.
> - Run a git command that changes state (commit, push, merge, switch, rebase) without reading `git status -sb` first in the same step. You may have switched the checkout.
> - Merge a PR.
> - Run the emulator, Metro or the local API anywhere except a visible Rex pane.
> - Stop one of those panes while you're using it.
> - Wipe app data or uninstall the app without asking.
> - Commit a temporary demo edit.
> - Run a long process in the background where you can't see it.
> - Deploy production before you say go.

## 1b. Agents: who writes the code

![Agents](img/agents.png)

| Role                  | Model                                                                 | Does                                                                                                 | Never does                                                                        |
| --------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Orchestrator** (me) | Opus 5.5 Fast, this session                                           | writes the contract and the briefs, integrates, commits, opens PRs, runs the Rex panes, talks to you | hands off git, Rex panes or anything that leaves this machine                     |
| **Executor**          | `opencode-go/deepseek-v4.1-flash`, effort `low`, the `executor` agent | builds one brief on exactly the files it names, and runs the check the brief names                   | commits, pushes, touches the emulator or Rex panes, edits files outside its brief |
| **Verifier**          | `anthropic/claude-opus-5-5` subagent, or me                           | checks the diff against the brief, runs `npm run check`, drives the emulator, and makes the evidence | rewrites the work; it sends back a fix list                                       |

> [!tip] Rules that make cheap executors safe
>
> - **Contract first.** Before fanning out, I write and commit the shared pieces myself: D1 schema, valibot schemas, route list, the UI kit API. Executors build against them.
> - **No overlapping files.** Parallel briefs never share a file. Shared files such as `package.json`, the schema and the router index are mine.
> - **Briefs are exact,** because effort is low. Each one gives:
>   - the goal and the hi-fi screen or mockup
>   - the files to touch, and only those
>   - the contract to follow
>   - the check to run
>   - the report format: files changed, check output, and anything it couldn't do
> - **One emulator, one driver.** Screen verification runs one at a time. Code verification can run in parallel.
> - **Failure:** a verifier's fix list gets one re-brief. If it fails again, I fix it myself.
> - The 3-round rule for checks applies to every agent.

## 2. Validation levels

| Level             | What it checks                                                                               | Who runs it  | When                  | Proof you see                    |
| ----------------- | -------------------------------------------------------------------------------------------- | ------------ | --------------------- | -------------------------------- |
| **Types**         | `tsc` for api, mobile and scripts                                                            | me + Actions | every commit and PR   | green check                      |
| **API tests**     | every route: happy path, valibot rejects, 404 for another family, same id twice, sync cursor | me + Actions | every PR              | green check + count in the PR    |
| **Screens**       | emulator on the local backend, compared with the hi-fi or our mockups                        | me           | every PR with screens | evidence table + collage + video |
| **Your walk**     | "Cara mencoba" steps                                                                         | you          | every PR              | your approval                    |
| **Dev stage**     | deployed Worker answers, one smoke request                                                   | me           | after each merge      | line in `log.md`                 |
| **Sprint review** | Laras's full path, Sari through the script, on production                                    | you + me     | Friday                | release with video + APK, report |

> [!warning] Rules for every check
>
> - **Three rounds at most.** After the third, I report the result as it stands and say what I didn't check.
> - **One run, one collage.** All screenshots from a run go into one image before I read it.
> - **Long runs stop at about 15 minutes.**
> - **No extra checks.** Only the ones in this table, or ones you ask for.

## 3. Proof of work: what each PR contains

![What a PR contains](img/pr-anatomy.png)

> [!example] PR sections, in Indonesian
>
> 1. **Ringkasan**: what changed, in two to four lines.
> 2. **Tasks**: `Closes #…` for each task issue.
> 3. **Bukti**: what proves it works.
>    - The evidence table: step, expected, seen, OK.
>    - The API test count.
>    - Links to the collage and the video.
> 4. **Cara mencoba**: numbered steps, each with "Terlihat:" (what you should see).
> 5. **Belum dicek**: what I didn't prove.
> 6. **Catatan review**: what ponytail-review found and what I left on purpose.

> [!info] Where evidence lives
>
> - `docs/sprint-1/evidence/<story>/` holds:
>   - `plan.md`: run plan and evidence table
>   - `collage.png`
>   - `actions.jsonl`: every tap, timed, from `drive.py`
> - **Videos** go on the sprint's GitHub release (§7), not in git. Git keeps every version of a file forever, so videos would make every clone heavy.
> - The sprint report reuses the collages.

## 4. How you test a PR

> [!tip] What runs where (I start all three, you watch)
>
> | Rex pane     | Runs                                                                                                                                                     |
> | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
> | **emulator** | `emulator -avd Pixel_Lite_API35`: Android 15, Google APIs, keyboard on. I don't touch your other AVDs.                                                   |
> | **api**      | `npm run dev:api` (wrangler dev on port 8787): the local Worker, D1 and the family hubs. Login links print here. SST is for deploys only.                |
> | **metro**    | `npm run android -w mobile` (build + Metro) or `npm run start -w mobile`. Metro always runs on **port 8090**: 8081 belongs to another project's session. |
>
> I open them with `rex split … --focus=false`, so your focus stays where it is, and read their output with `rex capture`. Before I stop one, I check that the pane is mine and that you're done with it.

> [!tip] Helpers you'll see in "Cara mencoba"
>
> | Command                                                                  | What it does                                                                                        |
> | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
> | `npm run check`                                                          | Types + API tests, the same as Actions.                                                             |
> | `npm run link -- '<link>'`                                               | Opens a link on the emulator the way a tap does: Android runs its App Link check, then opens Rukun. |
> | `adb emu sms send 1500 "<link>"`                                         | Puts the link in Messages, where you tap it like a real message.                                    |
> | `npm run post-as -- +6281299990002 acara-keluarga "Siap, saya bawa kue"` | Posts a message as that account. Add `API_URL=https://rukun.mwyndham.dev` in front for production.  |
> | `npm run post-as -- +6281299990002 --join <code> Sari`                   | That account joins with an invite code and claims the row named Sari.                               |
>
> **Login links in S1:** the link appears in the **api** pane as `login link: https://…`. Copy it into `npm run link`.

> [!info] Sprint 2: the web build instead of the emulator
> The emulator is busy this sprint, so screens are checked on the web build at `http://localhost:8090` (Metro serves it). A Playwright script drives it in Helium, one browser context per member. Details in [Sprint 2 plan](sprint-2/plan.md) §1.

> [!note] Debug builds and App Links
> A debug build isn't signed with the key listed in `assetlinks.json`, so Android won't open our links in it by itself. I approve the domain for the test with `pm set-app-links`. That proves the app handles the link. It doesn't prove the release-key check, and every PR says so under Belum dicek.

## 5. Environments

| Stage          | Where                                     | When                               | Login links                |
| -------------- | ----------------------------------------- | ---------------------------------- | -------------------------- |
| **local**      | `npm run dev:api` in the **api** Rex pane | while building and testing a PR    | printed in the pane        |
| **dev**        | workers.dev                               | deployed by me after each merge    | `npx sst logs --stage dev` |
| **production** | `rukun.mwyndham.dev`                      | once, at sprint end, after your go | same, `--stage production` |

## 6. Names and formats

| Thing  | Format                                                                                                                            | Example                                          |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Issue  | `<task>: <title>`, **Deskripsi** then **Selesai jika**, milestone **Sprint 1**, label with the story, Story points 1 on the board | `1.3a: API undangan dan status anggota` · `US01` |
| Branch | `s1/<story>-<slug>`, or `release/<tag>` for the sprint's release                                                                  | `s1/1.3-undangan`, `release/v0.1.0`              |
| Commit | `<task>: <what>`, in English, `Refs #n`                                                                                           | `1.3a: join and claim a member row`              |
| PR     | `<story> · <story title>`, in Indonesian, the story's points under **Tugas**                                                      | `1.3 · Link undangan dan status anggota`         |
| Log    | one entry per work day: **Selesai · Rencana · Hambatan**, in Indonesian, with PR links                                            | `docs/sprint-1/log.md`                           |

> [!question] Language choice
> PRs, issues and the log are in Indonesian, because the lecturer reads them and the report reuses them. Code, comments and commits are in English. Tell me if you want it the other way.

## 7. Release at sprint end

> [!tip] One release per sprint, tagged on `main`
>
> 1. After the production run, I open a PR from `release/v0.<sprint>.0` with the sprint's last changes. Its description is the release notes, in Indonesian: what shipped, what changed from the plan, and what isn't checked.
> 2. You merge it. `.github/workflows/release.yml` tags the merge commit with the branch's tag and makes a release with the PR's title and description.
> 3. I upload the demo video and the universal APK, built with `./gradlew assembleRelease` and the production API URL.
