var path = require("path");
require("dotenv").config();

// DATABASE_URL if set, otherwise the separate PG* variables.
var db = {
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT) || 5432,
  db: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
};
if (process.env.DATABASE_URL) {
  var url = new URL(process.env.DATABASE_URL);
  db = {
    host: url.hostname,
    port: parseInt(url.port) || 5432,
    db: decodeURIComponent(url.pathname.slice(1)),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
  };
  // sql-migrations' pg adapter ignores the ssl option below; node-postgres
  // takes TLS from PGSSLMODE in the environment, so pass the URL's sslmode on.
  if (url.searchParams.get("sslmode")) {
    process.env.PGSSLMODE = url.searchParams.get("sslmode");
  }
}

require("sql-migrations").run({
  migrationsDir: path.resolve(__dirname, "migrations"),
  host: db.host,
  port: db.port,
  db: db.db,
  user: db.user,
  password: db.password,
  adapter: "pg",
  config: {
    // TLS unless PGSSLMODE=disable (the Postgres on the server has none).
    ssl:
      process.env.PGSSLMODE === "disable"
        ? false
        : {
            rejectUnauthorized: false,
            require: true,
          },
  },
});
