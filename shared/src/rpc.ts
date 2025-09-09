import { RpcGroup, Rpc } from "@effect/rpc";
import { Schema } from "effect";
export class RpcDef extends RpcGroup.make(
  Rpc.make("GetSchedule", {}),
  Rpc.make("ClockIn", {
    success: Schema.Number,
    error: Schema.Any,
  }),
  Rpc.make("ClockOut", {}),
) {}
