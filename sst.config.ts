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
    const sttSecret = new sst.Secret("SttSecret");

    // Binding names come from the component names, and match apps/api/wrangler.jsonc.
    const db = new sst.cloudflare.D1("DB", { transform: { database: { primaryLocationHint: "apac" } } });
    const hub = new sst.cloudflare.DurableObject("FamilyHub", { className: "FamilyHub" });
    const pushQueue = new sst.cloudflare.Queue("PushQueue");
    const waQueue = new sst.cloudflare.Queue("WaQueue");

    // Dev stages have no fixed host, so Better Auth reads it from the request there.
    // Voice replies are transcribed on the owner's laptop, reached through the rukun-stt tunnel (scripts/stt-laptop.sh).
    const environment: Record<string, $util.Input<string>> = {
      BETTER_AUTH_SECRET: authSecret.value,
      STT_URL: "https://stt.mwyndham.dev",
      STT_SECRET: sttSecret.value,
    };
    if (isProd) environment.BETTER_AUTH_URL = "https://rukun.mwyndham.dev";
    // The fake WhatsApp page shows login links, so it never runs on production.
    else environment.WA_SIM = "1";

    const api = new sst.cloudflare.Worker("Api", {
      handler: "apps/api/src/index.ts",
      url: true,
      domain: isProd ? "rukun.mwyndham.dev" : undefined,
      link: [db, hub, pushQueue, waQueue],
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

    // The Api script consumes its own queue, so the consumer shares its D1 binding and code.
    new cloudflare.QueueConsumer("PushConsumer", {
      accountId: sst.cloudflare.DEFAULT_ACCOUNT_ID,
      queueId: pushQueue.nodes.queue.id,
      scriptName: api.nodes.worker.scriptName,
      type: "worker",
      settings: { batchSize: 10, maxRetries: 3, maxWaitTimeMs: 1000 },
    });

    new cloudflare.QueueConsumer("WaConsumer", {
      accountId: sst.cloudflare.DEFAULT_ACCOUNT_ID,
      queueId: waQueue.nodes.queue.id,
      scriptName: api.nodes.worker.scriptName,
      type: "worker",
      settings: { batchSize: 10, maxRetries: 3, maxWaitTimeMs: 1000 },
    });

    // 8.2c: 11.00 UTC is 18.00 WIB, the evening before a deadline.
    new cloudflare.WorkersCronTrigger("ReminderCron", {
      accountId: sst.cloudflare.DEFAULT_ACCOUNT_ID,
      scriptName: api.nodes.worker.scriptName,
      schedules: [{ cron: "0 11 * * *" }],
    });

    return { url: api.url, dbId: db.databaseId, dbName: db.nodes.database.name };
  },
});
