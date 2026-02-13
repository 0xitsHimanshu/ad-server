import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./config/env.js";
import authPlugin from "./plugins/auth.js";
import authRoutes from "./modules/auth/routes.js";
import campaignsRoutes from "./modules/campaigns/routes.js";
import trackingRoutes from "./modules/tracking/routes.js";
import sspsRoutes from "./modules/ssps/routes.js";

async function buildServer() {
  const fastify = Fastify({ logger: true });

  await fastify.register(cors, { origin: true });
  await fastify.register(authPlugin);

  await fastify.register(authRoutes, { prefix: "/v1" });
  await fastify.register(campaignsRoutes, { prefix: "/v1" });
  await fastify.register(trackingRoutes, { prefix: "/v1" });
  await fastify.register(sspsRoutes, { prefix: "/v1" });

  fastify.get("/healthz", async () => ({ status: "ok", service: "control-plane" }));

  return fastify;
}

buildServer()
  .then(async (server) => {
    await server.listen({ port: env.PORT, host: env.HOST });
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exit(1);
  });
