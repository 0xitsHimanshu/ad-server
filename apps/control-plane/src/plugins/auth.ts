import fp from "fastify-plugin";
import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { Role } from "@dsp/shared";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

function roleFromToken(request: FastifyRequest): Role | undefined {
  const user = request.authUser as { role?: Role } | undefined;
  return user?.role;
}

function getBearerToken(request: FastifyRequest): string | undefined {
  const header = request.headers.authorization;
  if (!header) {
    return undefined;
  }
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return undefined;
  }
  return token;
}

const authPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorate("authenticate", async (request: FastifyRequest, reply: FastifyReply) => {
    const token = getBearerToken(request);
    if (!token) {
      return reply.code(401).send({ message: "Missing bearer token" });
    }
    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string; role: Role; email: string };
      request.authUser = payload;
    } catch {
      return reply.code(401).send({ message: "Invalid or expired token" });
    }
  });

  fastify.decorate("authorize", (roles: string[]) => {
    return async (request: FastifyRequest, reply: FastifyReply) => {
      const role = roleFromToken(request);
      if (!role || !roles.includes(role)) {
        return reply.code(403).send({ message: "Insufficient role" });
      }
    };
  });
};

export default fp(authPlugin);
