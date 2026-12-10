/// <reference path="./.sst/platform/config.d.ts" />
export default $config({
  app(input) {
    return {
      name: "rukun",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: input?.stage === "production",
      home: "cloudflare",
      providers: { cloudflare: "6.15.0" },
    };
  },
  async run() {
    const isProd = $app.stage === "production";
    const authSecret = new sst.Secret("BetterAuthSecret");

    // Binding names come from the component names, and match apps/api/wrangler.jsonc.
    const db = new sst.cloudflare.D1("DB", { transform: { database: { primaryLocationHint: "apac" } } });
    const hub = new sst.cloudflare.DurableObject("FamilyHub", { className: "FamilyHub" });

    // Dev stages have no fixed host, so Better Auth reads it from the request there.
    const environment: Record<string, $util.Input<string>> = { BETTER_AUTH_SECRET: authSecret.value };
    if (isProd) environment.BETTER_AUTH_URL = "https://rukun.mwyndham.dev";

    const api = new sst.cloudflare.Worker("Api", {
      handler: "apps/api/src/index.ts",
      url: true,
      domain: isProd ? "rukun.mwyndham.dev" : undefined,
      link: [db, hub],
      migrations: [{ tag: "v1", newSqliteClasses: ["FamilyHub"] }],
      compatibility: { date: "2026-08-15", flags: ["nodejs_compat"] },
      environment,
      transform: {
        worker: (args) => {
          args.bindings = $resolve([args.bindings]).apply(([bindings]) => [
            ...(bindings ?? []),
            { type: "ratelimit", name: "LOGIN_LIMIT", namespaceId: "51001", simple: { limit: 5, period: 60 } },
            { type: "ratelimit", name: "INVITE_LIMIT", namespaceId: "51002", simple: { limit: 60, period: 60 } },
          ]);
        },
      },
    });

    return { url: api.url, dbId: db.databaseId, dbName: db.nodes.database.name };
  },
});
