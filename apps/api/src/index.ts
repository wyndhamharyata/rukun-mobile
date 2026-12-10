import { env } from "cloudflare:workers";
import { Hono } from "hono";
import { auth } from "./auth";
import { familiesApi } from "./families";
import { inFamily, signedIn, type AppEnv } from "./member";
import { sync } from "./sync";

export { FamilyHub } from "./hub";

const app = new Hono<AppEnv>();

app.get("/", (c) => c.text("rukun"));
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.route("/api", familiesApi);
app.use("/api/f/:familyId/*", signedIn, inFamily);
app.route("/api/f/:familyId/sync", sync);
app.get("/api/f/:familyId/socket", (c) => env.FamilyHub.getByName(c.req.param("familyId")).fetch(c.req.raw));

export default app;
