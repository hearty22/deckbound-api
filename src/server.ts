import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
import { ZodError } from "zod";

import { engineRoutes } from "./routes/engine.js";
import { healthRoutes } from "./routes/health.js";
import { leaderboardRoutes } from "./routes/leaderboard.js";
import { runRoutes as demoRunRoutes } from "./routes/run.js";
import { submitRunRoutes } from "./routes/runs.js";
import { sessionRoutes } from "./routes/session.js";

export function buildServer(): FastifyInstance {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });
  const jwtSecret = process.env.JWT_SECRET ?? "dev-secret-change-me";

  if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required in production");
  }

  const corsOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : true;
  app.register(cors, { origin: corsOrigins });
  app.register(jwt, { secret: jwtSecret });
  app.register(rateLimit, { max: 60, timeWindow: "1 minute" });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: "Invalid request",
        issues: error.issues,
      });
    }
    if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
      return reply.status(error.statusCode).send({ error: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ error: "Internal server error" });
  });

  app.register(healthRoutes);
  app.register(engineRoutes);
  app.register(demoRunRoutes);
  app.register(sessionRoutes);
  app.register(submitRunRoutes);
  app.register(leaderboardRoutes);

  return app;
}
