import { env } from "cloudflare:workers";
import { Hono } from "hono";
import { auth } from "./auth";
import { familiesApi } from "./families";
import { inviteApi } from "./invite";
import { membersApi } from "./members";
import { inFamily, signedIn, type AppEnv } from "./member";
import { sync } from "./sync";
import { web } from "./web";

export { FamilyHub } from "./hub";

const app = new Hono<AppEnv>();

app.get("/", (c) => c.text("rukun"));
app.route("/", web);
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.route("/api", familiesApi);
app.use("/api/f/:familyId/*", signedIn, inFamily);
app.route("/api/f/:familyId/sync", sync);
app.route("/api/f/:familyId/members", membersApi);
app.route("/api/invite", inviteApi);
app.get("/api/f/:familyId/socket", (c) => env.FamilyHub.getByName(c.req.param("familyId")).fetch(c.req.raw));

export default app;
