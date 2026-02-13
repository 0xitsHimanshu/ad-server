import Fastify from "fastify";
import { OpenRtbBidRequest, OpenRtbBidResponse } from "@dsp/shared";
import { z } from "zod";

const env = z
  .object({
    PORT: z.coerce.number().default(8090),
    HOST: z.string().default("0.0.0.0"),
    WIN_NOTIFICATION_BASE: z.string().url().default("http://localhost:8090/win")
  })
  .parse(process.env);

const bidRequestSchema: z.ZodType<OpenRtbBidRequest> = z.object({
  id: z.string(),
  imp: z.array(
    z.object({
      id: z.string(),
      bidfloor: z.number().optional()
    })
  ),
  device: z
    .object({
      ua: z.string().optional(),
      ip: z.string().optional(),
      geo: z.object({ country: z.string().optional() }).optional(),
      devicetype: z.number().optional()
    })
    .optional(),
  user: z.object({ id: z.string().optional(), buyeruid: z.string().optional() }).optional(),
  tmax: z.number().optional()
});

function pickBidPrice(bidFloor = 0): number {
  const base = 1.2;
  return Math.max(base, bidFloor + 0.05);
}

function buildBidResponse(req: OpenRtbBidRequest): OpenRtbBidResponse {
  const imp = req.imp[0];
  const price = pickBidPrice(imp.bidfloor);
  return {
    id: req.id,
    cur: "USD",
    seatbid: [
      {
        bid: [
          {
            id: `bid_${req.id}`,
            impid: imp.id,
            price,
            adid: "cr_demo_1",
            crid: "cr_demo_1",
            nurl: `${env.WIN_NOTIFICATION_BASE}?bidid=bid_${req.id}&price=${price}`,
            adm: '<a href="https://example.com">Ad markup placeholder</a>'
          }
        ]
      }
    ]
  };
}

async function main() {
  const app = Fastify({ logger: true });

  app.get("/healthz", async () => ({ status: "ok", service: "bidder" }));

  app.post("/openrtb/bid", async (request, reply) => {
    const parsed = bidRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    if (parsed.data.imp.length === 0) {
      return reply.code(400).send({ message: "OpenRTB imp list cannot be empty" });
    }

    const response = buildBidResponse(parsed.data);
    return reply.code(200).send(response);
  });

  app.get("/win", async (request) => {
    request.log.info({ query: request.query }, "win_notification");
    return { ok: true };
  });

  await app.listen({ host: env.HOST, port: env.PORT });
}

main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
