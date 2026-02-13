import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(8080),
  HOST: z.string().default("0.0.0.0"),
  JWT_SECRET: z.string().min(24).default("change-this-in-production-please"),
  EVENT_SINK: z.enum(["log", "kafka"]).default("log")
});

export const env = envSchema.parse(process.env);
