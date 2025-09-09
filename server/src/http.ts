import {
  HttpLayerRouter,
  HttpServerResponse,
  HttpServerRequest,
} from "@effect/platform";
import { Layer, Effect } from "effect";
import { AuthService } from "./services/auth";

import { BunHttpServerRequest } from "@effect/platform-bun";
export const AuthRouter = HttpLayerRouter.use((router) =>
  Effect.gen(function* () {
    const authService = yield* AuthService;
    const prefixedRouter = router.prefixed("/api/auth");
    yield* prefixedRouter.add(
      "GET",
      "/health",
      Effect.fn("auth-health")(() => {
        return HttpServerResponse.text("OK");
      }),
    );

    yield* prefixedRouter.add(
      "*",
      "/*",
      Effect.fn("auth-route")(function* (request) {
        const authResponse = yield* authService.use((auth) =>
          auth.handler(BunHttpServerRequest.toRequest(request)),
        );
        const serverResponse = HttpServerResponse.raw(authResponse.body).pipe(
          HttpServerResponse.setStatus(authResponse.status),
          HttpServerResponse.setHeaders(authResponse.headers),
        );

        return serverResponse;
      }),
    );

    return prefixedRouter;
  }),
);
