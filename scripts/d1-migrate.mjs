// Applies apps/api/drizzle to the D1 database of the stage that `sst deploy` just wrote to .sst/outputs.json.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const { dbId, dbName } = JSON.parse(readFileSync(".sst/outputs.json", "utf8"));
const config = {
  name: "rukun-d1-migrate",
  d1_databases: [{ binding: "DB", database_name: dbName, database_id: dbId, migrations_dir: "../apps/api/drizzle" }],
};
writeFileSync(".sst/d1-migrate.json", JSON.stringify(config));
execFileSync("npx", ["wrangler", "d1", "migrations", "apply", "DB", "--remote", "-c", ".sst/d1-migrate.json"], {
  stdio: "inherit",
});
