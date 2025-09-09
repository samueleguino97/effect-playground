import { SqliteClient, SqliteMigrator } from "@effect/sql-sqlite-bun";
import { Layer } from "effect";

export const DbLive = SqliteClient.layer({
  filename: "pronto.db",
});

export const MigratorLive = SqliteMigrator.layer({
  loader: SqliteMigrator.fromFileSystem(
    Bun.fileURLToPath(new URL("../migrations", import.meta.url)),
  ),
  schemaDirectory: "src/migrations",
}).pipe(Layer.provide(DbLive));
