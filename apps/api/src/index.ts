import { env } from "cloudflare:workers";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { eventsApi } from "./events";
import { familiesApi } from "./families";
import { inviteApi } from "./invite";
import { inviteLimit, loginLimit } from "./limits";
import { membersApi } from "./members";
import { parseEventApi } from "./parse-event";
import { messagesApi } from "./messages";
import { inFamily, signedIn, type AppEnv } from "./member";
import { plusApi } from "./plus";
import { pushApi, sendTaskPushes, type TaskPush } from "./push";
import { sendDueReminders } from "./reminders";
import { searchApi } from "./search";
import { sim } from "./sim";
import { deliverWhatsApp, type WaJob } from "./wa";
import { roomsApi } from "./rooms";
import { sync } from "./sync";
import { tasksApi } from "./tasks";
import { sttApi, voiceApi } from "./voice";
import { web } from "./web";

export { FamilyHub } from "./hub";

const app = new Hono<AppEnv>();

app.get("/", (c) => c.text("rukun"));
// Local only: the web build on localhost:8090 calls this Worker on another port.
if (env.WEB_ORIGIN) app.use("/api/*", cors({ origin: env.WEB_ORIGIN, credentials: true }));
app.use("/j/*", inviteLimit);
app.route("/", web);
app.route("/sim/wa", sim);
app.post("/api/auth/phone-number/send-otp", loginLimit);
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.route("/api", familiesApi);
app.use("/api/f/:familyId/*", signedIn, inFamily);
app.route("/api/f/:familyId/sync", sync);
app.route("/api/f/:familyId/members", membersApi);
app.route("/api/f/:familyId/rooms", roomsApi);
app.route("/api/f/:familyId/rooms/:roomId", messagesApi);
app.route("/api/f/:familyId/tasks", tasksApi);
app.route("/api/f/:familyId/events", eventsApi);
app.route("/api/f/:familyId/parse-event", parseEventApi);
app.route("/api/f/:familyId/plus", plusApi);
app.route("/api/f/:familyId/search", searchApi);
app.route("/api/f/:familyId/push-token", pushApi);
app.route("/api/f/:familyId/voice", voiceApi);
app.route("/api/stt", sttApi);
app.use("/api/invite/*", inviteLimit);
app.route("/api/invite", inviteApi);
app.get("/api/f/:familyId/socket", (c) => env.FamilyHub.getByName(c.req.param("familyId")).fetch(c.req.raw));

// One Worker consumes both queues; the message body tells them apart.
export default {
  fetch: app.fetch,
  async queue(batch) {
    const wa = batch.messages.filter((message): message is Message<WaJob> => "waId" in message.body);

    for (const message of wa) await deliverWhatsApp(message);
    if (wa.length < batch.messages.length) await sendTaskPushes(batch as MessageBatch<TaskPush>);
  },
  async scheduled(controller) {
    await sendDueReminders(controller.scheduledTime);
  },
} satisfies ExportedHandler<Env, TaskPush | WaJob>;
