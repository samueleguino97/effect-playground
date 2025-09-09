import { Effect, Schema } from "effect";
import { Entity } from "@effect/cluster";
import { Rpc } from "@effect/rpc";

export const UnitPositionCountsEntity = Entity.make("UnitPositionCounts", [
  Rpc.make("Get", {
    success: Schema.Array(Schema.String),
  }),
  Rpc.make("Add", {
    payload: Schema.String,
  }),
]);

export const UnitPositionCountsLive = UnitPositionCountsEntity.toLayer(
  Effect.gen(function* () {
    const address = yield* Entity.CurrentAddress;
    const unitId = address.entityId;

    const state: string[] = [];

    return {
      Get: Effect.fnUntraced(function* () {
        console.log("GETTING", state);
        return state;
      }),

      Add: Effect.fnUntraced(function* ({ payload }) {
        console.log("ADDING", payload);
        state.push(payload);
      }),
    };
  }),
);
