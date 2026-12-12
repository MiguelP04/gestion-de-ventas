import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";

const databaseDir = path.join(process.cwd(), ".local", "pgdata");
const port = Number(process.env.LOCAL_PG_PORT ?? 5433);
const database = process.env.LOCAL_PG_DATABASE ?? "gestion_ventas";

const pg = new EmbeddedPostgres({
  databaseDir,
  user: "postgres",
  password: "password",
  port,
  persistent: true,
  autoRehydrateSymlinks: true,
});

async function main() {
  try {
    await pg.initialise();
    console.log("Cluster de PostgreSQL inicializado.");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!message.includes("already") && !message.includes("exist")) {
      throw error;
    }
  }

  await pg.start();
  console.log(`PostgreSQL local escuchando en el puerto ${port}.`);

  try {
    await pg.createDatabase(database);
    console.log(`Base de datos "${database}" creada.`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!message.includes("already") && !message.includes("exist")) {
      console.warn("No se pudo crear la base (puede que ya exista):", message);
    }
  }

  console.log("");
  console.log("DATABASE_URL=\"postgresql://postgres:password@localhost:" + port + "/" + database + "?schema=public\"");
  console.log("DIRECT_URL=\"postgresql://postgres:password@localhost:" + port + "/" + database + "?schema=public\"");
  console.log("");
  console.log("Deja este proceso corriendo y abre otra terminal para `npm run dev`.");
  console.log("Ctrl+C para detener la base local.");

  const shutdown = async () => {
    console.log("\nDeteniendo PostgreSQL local...");
    await pg.stop().catch(() => {});
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  await new Promise(() => {});
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
