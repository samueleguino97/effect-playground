import { RunnerAddress } from "@effect/cluster";
import { BunClusterShardManagerSocket, BunRuntime } from "@effect/platform-bun";
import { SqliteClient } from "@effect/sql-sqlite-bun";
import { Effect, Layer } from "effect";
import { Redacted } from "effect";

Layer.unwrapEffect(
  Effect.gen(function* () {
    const host = "localhost";
    return BunClusterShardManagerSocket.layer({
      storage: "sql",
      shardingConfig: {
        shardManagerAddress: RunnerAddress.make(host, 8080),
      },
    });
  }),
).pipe(
  Layer.provide(
    SqliteClient.layer({
      filename: "./db.sqlite",
      create: true,
    }),
  ),
  Layer.launch,
  BunRuntime.runMain,
);
