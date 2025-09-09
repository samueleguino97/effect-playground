import { Effect } from "effect";
import { SqlClient } from "@effect/sql";

export default Effect.flatMap(
  SqlClient.SqlClient,
  (sql) => sql`
    CREATE TABLE testing (
      id INTEGER PRIMARY KEY,
      name TEXT
    )
  `,
);
