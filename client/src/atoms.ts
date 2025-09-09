import { Atom, AtomRpc } from "@effect-atom/atom-react";
import { RpcClient as EffectRpcClient, RpcSerialization } from "@effect/rpc";
import { Layer, Effect } from "effect";
import { FetchHttpClient } from "@effect/platform";
import { RpcDef } from "shared";

const ProtocolLive = EffectRpcClient.layerProtocolHttp({
  url: "http://localhost:3000/rpc",
}).pipe(
  Layer.provide(FetchHttpClient.layer),
  Layer.provide(RpcSerialization.layerNdjson),
);

export class ProtocolClient extends AtomRpc.Tag<ProtocolClient>()(
  "@pronto/protocolClient",
  {
    group: RpcDef,
    protocol: ProtocolLive,
  },
) {}

class RpcClient extends Effect.Service<RpcClient>()("@pronto/RpcClient", {
  scoped: Effect.gen(function* () {
    return {
      client: yield* EffectRpcClient.make(RpcDef),
    } as const;
  }),
  dependencies: [ProtocolLive],
}) {}

const runtime = Atom.runtime(RpcClient.Default);

export const remoteScheduleAtom = runtime.atom(() =>
  Effect.gen(function* () {
    const rpc = yield* RpcClient;
    const clockIn = yield* rpc.client.ClockIn();
    return clockIn;
  }).pipe(Effect.catchTag("RpcClientError", Effect.die)),
);

export const scheduleAtom = Atom.writable(
  (get) => get(remoteScheduleAtom),
  (ctx, action) => {
    const result = ctx.get(scheduleAtom);
    return result;
  },
);
