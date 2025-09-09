import { RpcGroup, Rpc } from "@effect/rpc";
import { Effect } from "effect";
import { RpcDef } from "shared";
import { SqlClient } from "@effect/sql";

export const RpcGroupLive = RpcDef.toLayer(
  Effect.gen(function* () {
    yield* Effect.logInfo("Main RPC constructed!");
    const sql = yield* SqlClient.SqlClient;

    return RpcDef.of({
      GetSchedule: Effect.fn(function* () {}),
      ClockIn: Effect.fn(function* () {
        yield* Effect.logInfo("ClockIn Started");

        const res = yield* sql<any>`SELECT 1`;
        const v = res[0]?.["1"] || 0;
        return v;
      }),
      ClockOut: Effect.fn(function* () {}),
    });
  }),
);
