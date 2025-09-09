import {
  HttpLayerRouter,
  HttpServerResponse,
  FetchHttpClient,
  HttpMiddleware,
} from "@effect/platform";

import { BunHttpServer, BunRuntime } from "@effect/platform-bun";
import { OtlpTracer } from "@effect/opentelemetry";
import { Effect, Layer } from "effect";

const nested = Effect.fn("long running")(function* () {
  yield* Effect.sleep(1000);
  return "done";
});
const program = Effect.gen(function* () {
  yield* nested();
  yield* Effect.sleep(1000);
  yield* nested();
}).pipe(Effect.withSpan("main"));

const TracerLive = OtlpTracer.layer({
  url: "http://localhost:4318/v1/traces",
  resource: {
    serviceName: "programaaaaa",
    serviceVersion: "0.0.1",
  },
}).pipe(Layer.provide(FetchHttpClient.layer));

BunRuntime.runMain(program.pipe(Effect.provide(TracerLive)));
