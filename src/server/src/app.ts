import express from "express";
import dotenv from "dotenv";
import "./infra/cloudinary/config";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import ExpressMongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import morgan from "morgan";
import logger from "./infra/winston/logger";
import compression from "compression";
import passport from "passport";
import session from "express-session";
import { RedisStore } from "connect-redis";
import redisClient, { isRedisAvailable } from "./infra/cache/redis";
import configurePassport from "./infra/passport/passport";
import { cookieParserOptions } from "./shared/constants";
import globalError from "./shared/errors/globalError";
import { logRequest } from "./shared/middlewares/logRequest";
import { configureRoutes } from "./routes";
import { configureGraphQL } from "./graphql";
import webhookRoutes from "./modules/webhook/webhook.routes";
import healthRoutes from "./routes/health.routes";
// import { preflightHandler } from "./shared/middlewares/preflightHandler";
import { Server as HTTPServer } from "http";
import { SocketManager } from "@/infra/socket/socket";
import { connectDB } from "./infra/database/database.config";
import { setupSwagger } from "./docs/swagger";

dotenv.config();

export const createApp = async () => {
  const app = express();

  await connectDB().catch((err) => {
    console.error("❌ Failed to connect to DB:", err);
    process.exit(1);
  });

  const httpServer = new HTTPServer(app);

  // Initialize Socket.IO
  const socketManager = new SocketManager(httpServer);
  const io = socketManager.getIO();

  // Swagger Documentation
  setupSwagger(app);

  // Health check routes (no middleware applied)
  app.use("/", healthRoutes);

  // Basic
  app.use(
    "/webhook",
    bodyParser.raw({ type: "application/json" }),
    webhookRoutes
  );
  app.use(express.json());
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(cookieParser(process.env.COOKIE_SECRET, cookieParserOptions));

  app.set("trust proxy", 1);
  app.use(
    session({
      ...(isRedisAvailable() && { store: new RedisStore({ client: redisClient }) }),
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: true, // Keeps guest sessionId from the first request
      proxy: true, // Ensures secure cookies work with proxy
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // true in prod
        sameSite: "none", // Required for cross-site cookies
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      },
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());
  configurePassport();

  // Preflight handler removed to avoid conflicts

  // CORS — allow frontend origin (set CLIENT_URL_PROD / ALLOWED_ORIGINS on Render)
  const allowedOriginsList = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean)
    : process.env.CLIENT_URL_PROD
      ? [process.env.CLIENT_URL_PROD.trim().replace(/\/$/, "")]
      : ["https://lilybloom.vercel.app"];
  const devOrigins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000"];

  const corsOptions: cors.CorsOptions = {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/$/, "");
      const allowed = process.env.NODE_ENV === "production"
        ? allowedOriginsList
        : [...devOrigins, ...allowedOriginsList];
      if (allowed.includes(normalizedOrigin)) return callback(null, true);
      if (process.env.NODE_ENV === "production" && /^https:\/\/[\w.-]+\.vercel\.app$/.test(normalizedOrigin))
        return callback(null, true);
      callback(null, false); // don't pass Error — avoids 500 and Bad Gateway
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
      "Apollo-Require-Preflight",
    ],
    optionsSuccessStatus: 200,
    preflightContinue: false,
  };
  app.use(cors(corsOptions));

  app.use(helmet());
  app.use(helmet.frameguard({ action: "deny" }));

  // Extra Security
  app.use(ExpressMongoSanitize());
  app.use(
    hpp({
      whitelist: ["sort", "filter", "fields", "page", "limit"],
    })
  );

  app.use(
    morgan("combined", {
      stream: {
        write: (message) => logger.info(message.trim()),
      },
    })
  );
  app.use(compression());

  app.use("/", configureRoutes(io));

  // GraphQL setup
  await configureGraphQL(app);

  // Error & Logging
  app.use(globalError);
  app.use(logRequest);

  return { app, httpServer };
};
