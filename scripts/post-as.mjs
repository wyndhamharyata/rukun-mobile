import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const API_URL = process.env.API_URL ?? "http://localhost:8787";
const SESSIONS_PATH = join(import.meta.dirname, ".sessions.json");
const [phone, roomName, body, joinName] = process.argv.slice(2);
const joining = roomName === "--join";

if (!phone || !roomName || !body || (joining && !joinName)) {
  console.error('Usage: npm run post-as -- <phone> <room> "<message>"');
  console.error("       npm run post-as -- <phone> --join <invite code> <name of the invited row>");
  process.exit(1);
}

// shortcut: a deployed stage means the stage that `npm run deploy:*` last wrote to .sst, so deploy the stage you post to.
const database = API_URL.startsWith("http://localhost")
  ? ["--local"]
  : ["--remote", "-c", "../../.sst/d1-migrate.json"];

if (!/^\+628\d{8,11}$/.test(phone)) {
  console.error(`Not an Indonesian phone number: ${phone}`);
  process.exit(1);
}

function readSessions() {
  try {
    return JSON.parse(readFileSync(SESSIONS_PATH, "utf8"));
  } catch {
    return {};
  }
}

const sessions = readSessions();
const key = `${API_URL} ${phone}`;

function call(path, init = {}) {
  return fetch(`${API_URL}${path}`, init);
}

async function signIn() {
  await call("/api/auth/phone-number/send-otp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ phoneNumber: phone }),
  });

  const raw = execFileSync(
    "npx",
    [
      "wrangler",
      "d1",
      "execute",
      "DB",
      ...database,
      "--json",
      "--command",
      `select value from verification where identifier = 'phone-number-otp-${phone}'`,
    ],
    { cwd: "apps/api", encoding: "utf8" },
  );
  const code = JSON.parse(raw)[0].results[0].value.split(":")[0];

  const res = await call("/api/auth/phone-number/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ phoneNumber: phone, code }),
  });
  const cookie = res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");

  sessions[key] = cookie;
  writeFileSync(SESSIONS_PATH, JSON.stringify(sessions, null, 2));

  return cookie;
}

let cookie = sessions[key];

if (!cookie || (await call("/api/me", { headers: { cookie } })).status === 401) cookie = await signIn();

if (joining) {
  const preview = await (await call(`/api/invite/${body}`, { headers: { cookie } })).json();
  const row = preview.members?.find((m) => m.name === joinName && !m.joined);

  if (!row) {
    console.error(`No unclaimed row named ${joinName}: ${JSON.stringify(preview)}`);
    process.exit(1);
  }

  const res = await call(`/api/invite/${body}/claim`, {
    method: "POST",
    headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({ memberId: row.id }),
  });

  console.log(res.status, await res.text());
  process.exit(res.ok ? 0 : 1);
}

const me = await (await call("/api/me", { headers: { cookie } })).json();

if (!me.member) {
  console.error(`The account ${phone} has no family yet.`);
  process.exit(1);
}

const { familyId } = me.member;
const sync = await (await call(`/api/f/${familyId}/sync?since=0`, { headers: { cookie } })).json();
const room = sync.rooms.find((r) => r.name === roomName);

if (!room) {
  console.error(`No room named ${roomName}. Rooms: ${sync.rooms.map((r) => r.name).join(", ")}`);
  process.exit(1);
}

const res = await call(`/api/f/${familyId}/rooms/${room.id}/messages`, {
  method: "POST",
  headers: { cookie, "content-type": "application/json" },
  body: JSON.stringify({ id: crypto.randomUUID(), body }),
});

console.log(res.status, await res.text());
