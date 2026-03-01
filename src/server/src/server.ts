import { addAlias } from "module-alias";
import path from "path";

// Dynamically set module alias based on NODE_ENV
const isProduction = process.env.NODE_ENV === "production";
const projectRoot = path.resolve(__dirname, ".."); // Move up from src to project root
const aliasPath = path.join(projectRoot, isProduction ? "dist" : "src");

addAlias("@", aliasPath);

import { createApp } from "./app";

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0"; // 0.0.0.0 required for Render/cloud

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

async function bootstrap() {
  try {
    const { httpServer } = await createApp();

    httpServer.listen(Number(PORT), HOST, () => {
      console.log(`Server is running on http://${HOST}:${PORT}`);
    });

    httpServer.on("error", (err) => {
      console.error("Server error:", err);
      process.exit(1);
    });
  } catch (err) {
    console.error("Bootstrap failed:", err);
    process.exit(1);
  }
}

bootstrap();
