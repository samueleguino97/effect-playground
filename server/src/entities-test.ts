import { BunClusterRunnerSocket, BunRuntime } from "@effect/platform-bun";
import { Layer, Effect, Fiber } from "effect";
import { SqliteClient } from "@effect/sql-sqlite-bun";
import { UnitPositionCountsEntity } from "./entities";

const ClientLayer = BunClusterRunnerSocket.layer({
  storage: "sql",
  clientOnly: true,
}).pipe(
  Layer.provideMerge(
    SqliteClient.layer({
      filename: "./db.sqlite",
      create: true,
    }),
  ),
);

const task = Effect.gen(function* () {
  const client = yield* UnitPositionCountsEntity.client;
  const unitId = "1021";
  yield* Effect.repeat(
    Effect.gen(function* () {
      yield* client(unitId).Add(new Date().toISOString());
    }).pipe(Effect.withSpan("ShiftChanged")),
    { times: 100000 },
  );
});

let tasks = [task];

const taskFiber = Effect.forkAll(tasks);

const test = Effect.gen(function* () {
  const client = yield* UnitPositionCountsEntity.client;
  yield* Fiber.await(yield* taskFiber);
  const unitId = "1021";
  const all = yield* client(unitId).Get();
  //they should be ordered by date

  const parsed = all.map((x) => new Date(x));
  console.log(parsed);
  const sorted = [...parsed].sort((a, b) => a.getTime() - b.getTime());
  if (sorted.length !== parsed.length) {
    console.log("FAIL: not all elements were parsed");
    return;
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i] !== parsed[i]) {
      console.log("previous element", sorted[i - 1]);
      console.log("current element", sorted[i]);
      console.log("next element", sorted[i + 1]);
      console.log(`FAIL: element ${i} is not in order`);
      console.log(sorted[i], parsed[i]);
      console.log("previus normal element", parsed[i - 1]);
      console.log("current normal element", parsed[i]);
      console.log("next normal element", parsed[i + 1]);
      return;
    }
  }

  console.log("PASS");
  console.log("PROCESSED", all.length);
});
await Effect.runPromise(test.pipe(Effect.provide(ClientLayer)));
