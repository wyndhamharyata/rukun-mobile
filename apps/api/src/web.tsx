import { Hono } from "hono";
import { raw } from "hono/html";
import type { Child } from "hono/jsx";
import { findFamilyByCode, preview } from "./invite";

// Same order as palette in apps/mobile/src/ui/theme.ts; members.color is the index.
const palette = ["#FF5A1F", "#5D6B7A", "#1F8A83", "#8E5BC4", "#2F6FC9", "#D9453B", "#3FA650", "#6B4A00"];

// Debug key only. shortcut: add the release key's SHA-256 here once a release build is signed.
const appFingerprints = [
  "FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C",
];

const css = `
body { margin: 0; background: #F1F1EF; color: #1A1A1A; font: 15px/1.4 "Atkinson Hyperlegible Next", system-ui, sans-serif; }
main { max-width: 420px; margin: 0 auto; padding: 24px 16px; display: flex; flex-direction: column; gap: 12px; }
.logo { font-weight: 800; font-size: 20px; }
h1 { font-weight: 800; font-size: 26px; line-height: 1.2; margin: 0; }
.avs { display: flex; flex-wrap: wrap; gap: 6px; }
.av { width: 30px; height: 30px; display: grid; place-items: center; color: #fff; font: 700 13px "Atkinson Hyperlegible Mono", monospace; }
.btn { height: 50px; border-radius: 6px; display: grid; place-items: center; font: 700 14px "Atkinson Hyperlegible Mono", monospace; letter-spacing: .06em; text-transform: uppercase; color: #111; text-decoration: none; border: 1px solid #C94412; background: linear-gradient(#FF9466 0 50%, #F2561B 50% 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 2px 3px rgba(0,0,0,.18); margin-top: 6px; }
.btn:active { background: #F2561B; box-shadow: none; }
.lab { font: 700 11px/16px "Atkinson Hyperlegible Mono", monospace; letter-spacing: .08em; text-transform: uppercase; color: #62625E; margin-top: 10px; }
.code { font: 700 38px/1 "Atkinson Hyperlegible Mono", monospace; letter-spacing: .12em; text-align: center; padding: 14px; background: #fff; border: 1.5px dashed #1A1A1A; user-select: all; }
.note { font-size: 13px; color: #62625E; line-height: 1.35; }
`;

function Page(props: { title: string; children: Child }) {
  return (
    <>
      {raw("<!doctype html>")}
      <html lang="id">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{props.title}</title>
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@700&family=Atkinson+Hyperlegible+Next:wght@400;800&display=swap"
          />
          <style>{raw(css)}</style>
        </head>
        <body>
          <main>
            <div class="logo">Rukun</div>
            {props.children}
          </main>
        </body>
      </html>
    </>
  );
}

/** W1: where an invite link lands when the app isn't installed or App Links aren't verified. */
export const web = new Hono()
  .get("/.well-known/assetlinks.json", (c) =>
    c.json([
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "dev.mwyndham.rukun",
          sha256_cert_fingerprints: appFingerprints,
        },
      },
    ]),
  )
  .get("/j/:code", async (c) => {
    const family = await findFamilyByCode(c.req.param("code"));
    if (!family) {
      c.status(404);
      return c.html(
        <Page title="Rukun">
          <h1>Undangan tidak ditemukan.</h1>
        </Page>,
      );
    }
    const { members } = await preview(family);
    return c.html(
      <Page title={family.name}>
        <h1>{family.name}</h1>
        <div class="avs">
          {members.map((m) => (
            <span class="av" style={{ background: palette[m.color % palette.length] }}>
              {m.initials}
            </span>
          ))}
        </div>
        <a class="btn" href={`rukun://j/${family.inviteCode}`}>
          Buka di aplikasi
        </a>
        <div class="lab">Kode undangan</div>
        <div class="code">{family.inviteCode}</div>
        <div class="note">Belum punya aplikasinya? Pasang Rukun, lalu masukkan kode ini.</div>
      </Page>,
    );
  });
