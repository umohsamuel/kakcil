import { Pool } from "pg";
import { type DBConnectionCredentials } from "../secrets";

export const pgPoolConnection = (credentials: DBConnectionCredentials) => {
  if ("DATABASE_URL" in credentials) {
    // TLS follows the URL's sslmode: sslmode=disable for the Postgres on the
    // server itself, sslmode=require for Neon.
    return new Pool({ connectionString: credentials.DATABASE_URL });
  }
  return new Pool({
    host: credentials.PGHOST,
    database: credentials.PGDATABASE,
    user: credentials.PGUSER,
    password: credentials.PGPASSWORD,
    port: credentials.PGPORT,
    // TLS unless PGSSLMODE=disable: the Postgres on the server itself has no
    // TLS (traffic never leaves the machine), while Neon requires it.
    ssl:
      credentials.PGSSLMODE === "disable"
        ? false
        : {
            //@ts-expect-error
            require: true,
          },
  });
};
