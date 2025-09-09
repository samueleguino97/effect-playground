import {
  HttpLayerRouter,
  HttpServerResponse,
  FetchHttpClient,
  HttpMiddleware,
} from "@effect/platform";
import { Layer, Effect } from "effect";
import { BunHttpServer, BunRuntime } from "@effect/platform-bun";
import { OtlpTracer } from "@effect/opentelemetry";
import { RpcServer, RpcSerialization } from "@effect/rpc";
import { RpcGroupLive } from "./rpc";
import { RpcDef } from "shared";
import { AuthRouter } from "./http";
import { AuthService } from "./services/auth";
import { DbLive, MigratorLive } from "./services/db";

const HealthRouter = HttpLayerRouter.use((router) =>
  router.add("GET", "/health", HttpServerResponse.text("OK")),
);

const RpcRouter = RpcServer.layerHttpRouter({
  group: RpcDef,
  path: "/rpc",
  protocol: "http",
  spanPrefix: "rpc",
}).pipe(
  Layer.provide(RpcGroupLive),
  Layer.provide(RpcSerialization.layerNdjson),
);

const TracerLive = OtlpTracer.layer({
  url: "http://localhost:4318/v1/traces",
  resource: {
    serviceName: "pronto-api",
    serviceVersion: "0.0.1",
  },
}).pipe(Layer.provide(FetchHttpClient.layer));

const AllRoutes = Layer.mergeAll(HealthRouter, RpcRouter, AuthRouter).pipe(
  Layer.provide(
    HttpLayerRouter.cors({
      allowedOrigins: ["*"],
      allowedMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["*"],
      credentials: true,
    }),
  ),
);

const HttpLive = HttpLayerRouter.serve(AllRoutes).pipe(
  HttpMiddleware.withTracerDisabledWhen(
    (request) => request.url === "/health" || request.method === "OPTIONS",
  ),
  Layer.provide(DbLive),
  Layer.provide(AuthService.Default),
  Layer.provide(MigratorLive),
  Layer.provide(BunHttpServer.layer({ port: 3000 })),
  Layer.provide(TracerLive),
);
BunRuntime.runMain(Layer.launch(HttpLive));
