const express = require("express");
const { Pool } = require("pg");
const { randomInt } = require("node:crypto");
const path = require("node:path");
const port = process.env.PORT || 3000;

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const ALPHABET =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const reserved = ["api", "health"];

let server;

function shutdown(signal) {
  console.log(`${signal} received, shutting down`);

  // safety net: force exit if something hangs
  setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 8000).unref();

  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

function makeCode(length = 6) {
  let code;
  do {
    code = "";
    for (let i = 0; i < length; i++)
      code += ALPHABET[randomInt(ALPHABET.length)];
  } while (reserved.includes(code.toLowerCase()));
  return code;
}

function isValidHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

// health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
// returns links from db + their hit count
app.get("/api/links", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT code, url, hits, created_at FROM url_table ORDER BY created_at DESC",
    );

    res.status(200).json(rows);
  } catch (err) {
    next(err);
  }
});

app.use(express.static(path.join(__dirname, "static")));

app.get("/:code", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "UPDATE url_table SET hits = hits + 1 WHERE code = $1 RETURNING url",
      [req.params.code],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "URL could not be found." });
    }

    res.redirect(302, rows[0].url);
  } catch (err) {
    next(err);
  }
});

app.post("/api/links", async (req, res, next) => {
  const { url } = req.body ?? {};
  if (typeof url !== "string" || !isValidHttpUrl(url)) {
    return res.status(400).json({ error: "Please submit a valid URL." });
  }
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const { rows } = await pool.query(
          `INSERT INTO url_table (code, url) VALUES ($1, $2)
           RETURNING code, url, hits, created_at`,
          [makeCode(), url],
        );
        return res.status(201).json(rows[0]);
      } catch (err) {
        if (err.code !== "23505") throw err; // retry only on duplicate code
      }
    }
    res.status(500).json({ error: "Could not generate a unique code." });
  } catch (err) {
    next(err);
  }
});

pool
  .query(
    "CREATE TABLE IF NOT EXISTS url_table (id serial primary key, code text unique not null, url text not null, hits int not null default 0, created_at timestamptz not null default now())",
  )
  .then(() => {
    server = app.listen(port, () => {
      console.log(`Server is listening on PORT ${port}`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
