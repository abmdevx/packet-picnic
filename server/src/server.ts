import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

const startServer = async () => {
  await connectDB();

  app.listen(env.PORT, () => {
    console.log("\n");
    console.log("\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m");
    console.log("\x1b[1m\x1b[32m  🚀 PACKET PICNIC SERVER\x1b[0m");
    console.log("\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m");
    console.log(`  \x1b[32m●\x1b[0m Status    : \x1b[32mRunning\x1b[0m`);
    console.log(`  \x1b[32m●\x1b[0m URL       : \x1b[31mhttp://localhost:${env.PORT}\x1b[0m`);
    console.log(`  \x1b[32m●\x1b[0m Port      : \x1b[33m${env.PORT}\x1b[0m`);
    console.log("\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m");
  });
};

startServer();