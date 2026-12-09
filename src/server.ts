import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import Fastify, { type FastifyInstance } from "fastify";

import { engineRoutes } from "./routes/engine.js";
import { healthRoutes } from "./routes/health.js";
import { runRoutes } from "./routes/run.js";

export function buildServer(): FastifyInstance {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });
  const jwtSecret = process.env.JWT_SECRET ?? "dev-secret-change-me";

  if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required in production");
  }

  app.register(cors, { origin: process.env.CORS_ORIGIN ?? true });
  app.register(jwt, { secret: jwtSecret });
  app.register(rateLimit, { max: 60, timeWindow: "1 minute" });
  app.register(healthRoutes);
  app.register(engineRoutes);
  app.register(runRoutes);

  return app;
}
