CREATE TABLE IF NOT EXISTS "effect_sql_migrations" (
  migration_id integer PRIMARY KEY NOT NULL,
  created_at datetime NOT NULL DEFAULT current_timestamp,
  name VARCHAR(255) NOT NULL
);
CREATE TABLE testing (
      id INTEGER PRIMARY KEY,
      name TEXT
    );

INSERT INTO effect_sql_migrations VALUES(1,'2025-08-27 21:06:46','initial');