import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { db } from "../../store/memory.js";

const pushBody = z.object({
  campaignId: z.string(),
  sspName: z.string().min(2),
  endpointUrl: z.string().url(),
  authToken: z.string().optional()
});

const sspsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post("/ssps/push-campaign", { preHandler: [fastify.authenticate, fastify.authorize(["admin"])] }, async (request, reply) => {
    const parsed = pushBody.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    const campaign = db.campaigns.get(parsed.data.campaignId);
    if (!campaign) {
      return reply.code(404).send({ message: "Campaign not found" });
    }

    // Integration stub. Replace with resilient adapter layer per SSP (OpenRTB/REST).
    request.log.info(
      {
        campaignId: campaign.id,
        ssp: parsed.data.sspName,
        endpoint: parsed.data.endpointUrl
      },
      "campaign_push_requested"
    );

    return reply.code(202).send({ queued: true, campaignId: campaign.id, ssp: parsed.data.sspName });
  });
};

export default sspsRoutes;
