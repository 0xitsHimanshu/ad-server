import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { db } from "../../store/memory.js";

const trackingEventBody = z.object({
  eventType: z.enum(["impression", "click", "conversion"]),
  timestamp: z.string().datetime(),
  requestId: z.string(),
  campaignId: z.string(),
  adGroupId: z.string(),
  creativeId: z.string(),
  userId: z.string().optional(),
  geoCountry: z.string().optional(),
  device: z.string().optional(),
  revenueMicros: z.number().int().nonnegative().optional(),
  costMicros: z.number().int().nonnegative().optional()
});

const reportQuery = z.object({
  campaignId: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional()
});

const trackingRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post("/tracking/events", async (request, reply) => {
    const parsed = trackingEventBody.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    db.trackingEvents.push(parsed.data);

    // Sink placeholder. Replace with Kafka producer in production.
    request.log.info({ event: parsed.data }, "tracking_event_ingested");

    return reply.code(202).send({ accepted: true });
  });

  fastify.get("/reports/summary", { preHandler: [fastify.authenticate, fastify.authorize(["admin", "advertiser"])] }, async (request, reply) => {
    const parsed = reportQuery.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    const from = parsed.data.from ? new Date(parsed.data.from).getTime() : Number.NEGATIVE_INFINITY;
    const to = parsed.data.to ? new Date(parsed.data.to).getTime() : Number.POSITIVE_INFINITY;

    const events = db.trackingEvents.filter((event) => {
      const ts = new Date(event.timestamp).getTime();
      const campaignMatch = parsed.data.campaignId ? event.campaignId === parsed.data.campaignId : true;
      return campaignMatch && ts >= from && ts <= to;
    });

    const impressions = events.filter((event) => event.eventType === "impression").length;
    const clicks = events.filter((event) => event.eventType === "click").length;
    const conversions = events.filter((event) => event.eventType === "conversion").length;
    const spendMicros = events.reduce((sum, event) => sum + (event.costMicros ?? 0), 0);
    const revenueMicros = events.reduce((sum, event) => sum + (event.revenueMicros ?? 0), 0);

    const ctr = impressions > 0 ? clicks / impressions : 0;
    const cpaMicros = conversions > 0 ? spendMicros / conversions : 0;
    const roas = spendMicros > 0 ? revenueMicros / spendMicros : 0;

    return {
      impressions,
      clicks,
      conversions,
      spendMicros,
      revenueMicros,
      ctr,
      cpaMicros,
      roas
    };
  });
};

export default trackingRoutes;
