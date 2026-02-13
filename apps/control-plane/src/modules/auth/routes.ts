import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { db } from "../../store/memory.js";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

const loginBody = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post("/auth/login", async (request, reply) => {
    const parsed = loginBody.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    const user = [...db.users.values()].find((candidate) => candidate.email === parsed.data.email);
    if (!user || user.password !== parsed.data.password) {
      return reply.code(401).send({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.JWT_SECRET, { expiresIn: "1h" });
    return reply.send({ accessToken: token, tokenType: "Bearer", expiresInSeconds: 3600 });
  });
};

export default authRoutes;
