import { betterAuth } from "better-auth";
import { openAPI } from "better-auth/plugins";
import { Effect } from "effect";
import { Database } from "bun:sqlite";
import { SqlClient } from "@effect/sql";
export class AuthService extends Effect.Service<AuthService>()("@pronto/auth", {
  effect: Effect.gen(function* () {
    const auth = betterAuth({
      database: new Database("pronto-auth.db"),
      plugins: [],
    });
    return {
      use: Effect.fn("auth")(<T>(fn: (client: typeof auth) => Promise<T>) =>
        Effect.tryPromise({
          try: () => fn(auth),
          catch: (cause) => {
            throw cause;
          },
        }),
      ),
    };
  }),
  dependencies: [],
}) {}
