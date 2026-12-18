// Laptop side of voice replies. The API reaches /transcribe through the Cloudflare tunnel,
// and recordings that arrived while the laptop was offline are drained from each API in STT_APIS.
// Run with: node --env-file=.env scripts/stt-bridge.mjs   (whisper-server must listen on WHISPER_URL)
import { timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const PORT = 8179;
const WHISPER_URL = process.env.WHISPER_URL ?? "http://127.0.0.1:8178/inference";
const LLM_URL = process.env.LLM_URL ?? "http://127.0.0.1:8180/v1/chat/completions";
const DRAIN_MS = 15_000;
const MAX_BODY = 2_000_000;
const SECRET = process.env.STT_SECRET;
const APIS = (process.env.STT_APIS ?? "http://localhost:8787").split(",").filter(Boolean);

if (!SECRET) {
  console.error("STT_SECRET is missing from .env");
  process.exit(1);
}

const bearer = `Bearer ${SECRET}`;
const isLaptopCaller = (header = "") =>
  header.length === bearer.length && timingSafeEqual(Buffer.from(header), Buffer.from(bearer));

/** whisper-server converts any audio with ffmpeg (--convert) and answers { text }. */
async function transcribe(audio) {
  const form = new FormData();
  form.append("file", new Blob([audio]), "voice.m4a");
  form.append("response_format", "json");
  const res = await fetch(WHISPER_URL, { method: "POST", body: form });

  if (!res.ok) throw new Error(`whisper ${res.status}: ${await res.text()}`);

  const { text } = await res.json();

  // Whisper writes markers such as [BLANK_AUDIO] for silence.
  return text.replace(/\[[A-Z_ ]+\]/g, "").trim();
}

const answerSchema = {
  type: "object",
  properties: {
    dateWords: { type: ["string", "null"], maxLength: 60 },
    startsAt: { type: ["string", "null"], pattern: "^([01]\\d|2[0-3]):[0-5]\\d$" },
    place: { type: ["string", "null"], maxLength: 120 },
  },
  required: ["dateWords", "startsAt", "place"],
};

/** 5.2: Gemma on llama-server revises the phone's rule-based guess. */
async function parseEvent({ text, guess }) {
  const res = await fetch(LLM_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      temperature: 0,
      response_format: { type: "json_schema", json_schema: { name: "event", schema: answerSchema } },
      messages: [
        {
          role: "system",
          content:
            "You read one Indonesian family chat message and find the event in it. Answer JSON only. " +
            "dateWords: the exact words of the message that say the day, copied as written " +
            "(for example 'Minggu', 'besok', 'tgl 9 bulan depan', '27 Desember'), or null. Do not turn them into a date. " +
            "startsAt: the time as HH:MM, 24-hour; 'sore' and 'malam' are afternoon and evening, null when no time is said. " +
            "place: the place as written, without 'di' or 'ke'; null when no place is said. " +
            "A rule-based guess is given; keep what it got right and correct what it got wrong.",
        },
        {
          role: "user",
          content: `Message: ${text}\nRule-based guess: ${JSON.stringify(guess)}`,
        },
      ],
    }),
  });

  if (!res.ok) throw new Error(`llm ${res.status}: ${await res.text()}`);

  const { choices } = await res.json();

  return JSON.parse(choices[0].message.content);
}

const readJson = async (req) => {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64_000) throw new Error("too large");
    chunks.push(chunk);
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
};

const server = createServer(async (req, res) => {
  const answer = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (req.method !== "POST" || !["/transcribe", "/parse-event"].includes(req.url)) {
    return answer(404, { error: "not_found" });
  }
  if (!isLaptopCaller(req.headers.authorization)) return answer(401, { error: "unauthorized" });

  if (req.url === "/parse-event") {
    try {
      const started = Date.now();
      const result = await parseEvent(await readJson(req));

      console.log(`parse in ${Date.now() - started} ms: ${JSON.stringify(result)}`);
      return answer(200, result);
    } catch (error) {
      console.error("parse failed", error.message);
      return answer(502, { error: "model_failed" });
    }
  }

  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) return answer(413, { error: "too_large" });
    chunks.push(chunk);
  }

  try {
    const started = Date.now();
    const text = await transcribe(Buffer.concat(chunks));

    console.log(`live ${size} B in ${Date.now() - started} ms: ${text}`);
    answer(200, { text });
  } catch (error) {
    console.error("live failed", error.message);
    answer(502, { error: "transcriber_failed" });
  }
});

async function drain(api) {
  const res = await fetch(`${api}/api/stt/jobs`, { headers: { authorization: bearer } });

  if (!res.ok) throw new Error(`jobs ${res.status}`);

  const { jobs } = await res.json();

  for (const job of jobs) {
    const text = await transcribe(Buffer.from(job.audio, "base64"));
    const done = await fetch(`${api}/api/stt/jobs/${job.id}`, {
      method: "POST",
      headers: { authorization: bearer, "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });

    console.log(`drained ${job.id} from ${api} (${done.status}): ${text}`);
  }
}

async function drainAll() {
  for (const api of APIS) {
    try {
      await drain(api);
    } catch (error) {
      console.error(`drain ${api}: ${error.message}`);
    }
  }
}

server.listen(PORT, "127.0.0.1", () => console.log(`stt bridge on 127.0.0.1:${PORT}, draining ${APIS.join(", ")}`));
await drainAll();
setInterval(drainAll, DRAIN_MS);
