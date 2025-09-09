import { RunnerAddress } from "@effect/cluster";
import { BunClusterRunnerSocket, BunRuntime } from "@effect/platform-bun";
import { SqliteClient } from "@effect/sql-sqlite-bun";
import { Effect, Layer } from "effect";
import { Redacted } from "effect";
import { UnitPositionCountsLive } from "./entities";

UnitPositionCountsLive.pipe(
  Layer.provide(
    BunClusterRunnerSocket.layer({
      storage: "sql",
      shardingConfig: {
        shardManagerAddress: RunnerAddress.make("localhost", 8080),
      },
    }),
  ),
  Layer.provide(
    SqliteClient.layer({
      filename: "./db.sqlite",
      create: true,
    }),
  ),
  Layer.launch,
  BunRuntime.runMain,
);
