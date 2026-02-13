import "fastify";

declare module "fastify" {
  interface FastifyRequest {
    authUser?: { sub: string; role: string; email: string };
  }

  interface FastifyInstance {
    authenticate: (request: import("fastify").FastifyRequest, reply: import("fastify").FastifyReply) => Promise<void>;
    authorize: (roles: string[]) => (request: import("fastify").FastifyRequest, reply: import("fastify").FastifyReply) => Promise<void>;
  }
}
