import { vValidator } from "@hono/valibot-validator";
import { asc, eq, isNotNull } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { Hono } from "hono";
import { raw } from "hono/html";
import type { Child } from "hono/jsx";
import * as v from "valibot";
import { phoneSchema } from "./auth";
import { db } from "./db";
import { members, waMessages, waNumbers } from "./db/schema";
import { receiveWhatsApp, resendWhatsApp } from "./wa";

const jakartaClock = (time: number) => new Date(time + 7 * 3_600_000).toISOString().slice(11, 16);

const css = `
body { margin: 0; background: #E9E4DC; color: #1A1A1A; font: 15px/1.4 system-ui, sans-serif; }
main { max-width: 440px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; background: #EFE7DD; }
.sim { background: #D9453B; color: #fff; text-align: center; font: 700 12px/28px monospace; letter-spacing: .12em; }
header { background: #075E54; color: #fff; padding: 12px 16px; display: flex; gap: 12px; align-items: center; }
header a { color: #fff; text-decoration: none; font-size: 20px; }
header b { font-size: 17px; }
.list a { display: block; padding: 14px 16px; border-bottom: 1px solid #ddd; background: #fff; color: inherit; text-decoration: none; }
.list small { color: #667; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chat { flex: 1; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.b { max-width: 82%; padding: 8px 10px; border-radius: 8px; white-space: pre-wrap; word-break: break-word; box-shadow: 0 1px 1px rgba(0,0,0,.12); }
.out { background: #fff; align-self: flex-start; }
.in { background: #D9FDD3; align-self: flex-end; }
.meta { font-size: 11px; color: #667; margin-top: 4px; }
.bad { color: #A8281E; }
.quick { margin-top: 6px; }
.quick button, .bar button { width: 100%; padding: 8px; border: 0; border-top: 1px solid #eee; background: none; color: #027EB5; font-weight: 600; font-size: 15px; }
.bar { padding: 8px; display: flex; gap: 8px; background: #F0F0F0; }
.bar textarea { flex: 1; border: 0; border-radius: 18px; padding: 10px 14px; font: inherit; resize: none; }
.bar button { width: auto; border: 0; background: #075E54; color: #fff; border-radius: 18px; padding: 0 16px; }
.tools { padding: 8px 12px; display: flex; gap: 8px; flex-wrap: wrap; background: #fff; border-bottom: 1px solid #ddd; }
.tools button { padding: 6px 10px; border: 1px solid #075E54; background: #fff; color: #075E54; border-radius: 14px; font-size: 13px; }
`;

const LABEL = "SIMULASI · bukan WhatsApp sungguhan";
const OPTIN = "Halo Rukun, saya mau terima pengingat.";
const statusText = {
  queued: "mengirim…",
  sent: "terkirim",
  failed: "gagal",
  no_optin: "tidak terkirim: belum opt-in",
  received: "",
};

function Page(props: { title: string; back?: boolean; children: Child }) {
  return (
    <>
      {raw("<!doctype html>")}
      <html lang="id">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{props.title}</title>
          <style>{raw(css)}</style>
        </head>
        <body>
          <main>
            <div class="sim">{LABEL}</div>
            <header>
              {props.back ? <a href="/sim/wa">‹</a> : null}
              <b>{props.title}</b>
            </header>
            {props.children}
          </main>
        </body>
      </html>
    </>
  );
}

const phoneParam = v.object({ phone: phoneSchema });
const replySchema = v.object({
  text: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(1000)),
  taskId: v.optional(v.string()),
});

/** 8.2a: the fake WhatsApp, local and dev only (WA_SIM). Every number Rukun messages, and the no-app members' numbers. */
export const sim = new Hono()
  .use(async (c, next) => (env.WA_SIM ? next() : c.notFound()))
  .get("/", async (c) => {
    const rows = await db.select().from(waMessages).orderBy(asc(waMessages.createdAt));
    const noApp = await db
      .select({ phone: members.whatsapp, name: members.name })
      .from(members)
      .where(isNotNull(members.whatsapp));
    const names = new Map(noApp.map((m) => [m.phone, m.name]));
    const phones = [...new Set([...rows.map((r) => r.phone).reverse(), ...noApp.map((m) => m.phone!)])];

    return c.html(
      <Page title="Chat">
        <div class="list">
          {phones.map((phone) => {
            const last = rows.filter((r) => r.phone === phone).at(-1);

            return (
              <a href={`/sim/wa/${encodeURIComponent(phone)}`}>
                <b>{names.get(phone) ? `${names.get(phone)} · ${phone}` : phone}</b>
                <small>{last?.body ?? "Belum ada pesan"}</small>
              </a>
            );
          })}
        </div>
      </Page>,
    );
  })
  .get("/:phone", vValidator("param", phoneParam), async (c) => {
    const { phone } = c.req.valid("param");
    const rows = await db
      .select()
      .from(waMessages)
      .where(eq(waMessages.phone, phone))
      .orderBy(asc(waMessages.createdAt));
    const [number] = await db.select().from(waNumbers).where(eq(waNumbers.phone, phone));
    const base = `/sim/wa/${encodeURIComponent(phone)}`;

    return c.html(
      <Page title={phone} back>
        <div class="tools">
          {number?.optedInAt ? null : (
            <form method="post" action={`${base}/reply`}>
              <input type="hidden" name="text" value={OPTIN} />
              <button>Kirim opt-in</button>
            </form>
          )}
          <form method="post" action={`${base}/reachable`}>
            <button>{number?.unreachable ? "Nomor aktif lagi" : "Nomor tidak aktif"}</button>
          </form>
        </div>
        <div class="chat">
          {rows.map((row) => (
            <div class={`b ${row.direction}`}>
              {row.body}
              <div class={`meta ${row.status === "failed" || row.status === "no_optin" ? "bad" : ""}`}>
                {jakartaClock(row.createdAt)} {statusText[row.status]}
              </div>
              {row.status === "failed" ? (
                <form method="post" action={`${base}/resend/${row.id}`} class="quick">
                  <button>KIRIM ULANG</button>
                </form>
              ) : null}
              {row.direction === "out" && row.kind === "reminder" && row.taskId && row.status === "sent" ? (
                <form method="post" action={`${base}/reply`} class="quick">
                  <input type="hidden" name="text" value="SELESAI" />
                  <input type="hidden" name="taskId" value={row.taskId} />
                  <button>SELESAI</button>
                </form>
              ) : null}
            </div>
          ))}
        </div>
        <form method="post" action={`${base}/reply`} class="bar">
          <textarea name="text" rows={1} placeholder="Ketik pesan" />
          <button>Kirim</button>
        </form>
      </Page>,
    );
  })
  .post("/:phone/reply", vValidator("param", phoneParam), vValidator("form", replySchema), async (c) => {
    const { phone } = c.req.valid("param");

    await receiveWhatsApp(phone, c.req.valid("form"));

    return c.redirect(`/sim/wa/${encodeURIComponent(phone)}`);
  })
  .post("/:phone/reachable", vValidator("param", phoneParam), async (c) => {
    const { phone } = c.req.valid("param");
    const [number] = await db.select().from(waNumbers).where(eq(waNumbers.phone, phone));

    await db
      .insert(waNumbers)
      .values({ phone, unreachable: !number?.unreachable })
      .onConflictDoUpdate({ target: waNumbers.phone, set: { unreachable: !number?.unreachable } });

    return c.redirect(`/sim/wa/${encodeURIComponent(phone)}`);
  })
  .post("/:phone/resend/:id", vValidator("param", v.object({ phone: phoneSchema, id: v.string() })), async (c) => {
    const { phone, id } = c.req.valid("param");

    await resendWhatsApp(id);

    return c.redirect(`/sim/wa/${encodeURIComponent(phone)}`);
  });
