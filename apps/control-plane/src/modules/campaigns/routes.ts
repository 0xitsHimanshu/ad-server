import { appendUtmParams, slugify, Targeting } from "@dsp/shared";
import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { db, id } from "../../store/memory.js";

const campaignBody = z.object({
  advertiserId: z.string(),
  name: z.string().min(3),
  objective: z.string().min(3),
  dailyBudgetMicros: z.number().int().positive(),
  totalBudgetMicros: z.number().int().positive(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime()
});

const adGroupBody = z.object({
  campaignId: z.string(),
  name: z.string().min(2),
  bidStrategy: z.enum(["CPC", "CPM"]),
  bidAmountMicros: z.number().int().positive(),
  targeting: z.custom<Targeting>()
});

const creativeBody = z.object({
  adGroupId: z.string(),
  name: z.string().min(2),
  type: z.enum(["banner", "video", "native"]),
  destinationUrl: z.string().url(),
  assetUrl: z.string().url()
});

const utmTemplateBody = z.object({
  advertiserId: z.string(),
  source: z.string().min(1),
  medium: z.string().min(1),
  campaign: z.string().min(1),
  term: z.string().optional(),
  content: z.string().optional()
});

const campaignsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/campaigns", { preHandler: [fastify.authenticate] }, async () => {
    return [...db.campaigns.values()];
  });

  fastify.post("/campaigns", { preHandler: [fastify.authenticate, fastify.authorize(["admin", "advertiser"])] }, async (request, reply) => {
    const parsed = campaignBody.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    const campaignId = id("cmp");
    const campaign = {
      id: campaignId,
      ...parsed.data,
      status: "draft" as const
    };
    db.campaigns.set(campaignId, campaign);
    return reply.code(201).send(campaign);
  });

  fastify.post("/ad-groups", { preHandler: [fastify.authenticate, fastify.authorize(["admin", "advertiser"])] }, async (request, reply) => {
    const parsed = adGroupBody.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    if (!db.campaigns.has(parsed.data.campaignId)) {
      return reply.code(404).send({ message: "Campaign not found" });
    }

    const adGroupId = id("ag");
    const adGroup = {
      id: adGroupId,
      ...parsed.data,
      status: "draft" as const
    };
    db.adGroups.set(adGroupId, adGroup);
    return reply.code(201).send(adGroup);
  });

  fastify.post("/creatives", { preHandler: [fastify.authenticate, fastify.authorize(["admin", "advertiser"])] }, async (request, reply) => {
    const parsed = creativeBody.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    if (!db.adGroups.has(parsed.data.adGroupId)) {
      return reply.code(404).send({ message: "Ad group not found" });
    }

    const creativeId = id("cr");
    const creative = {
      id: creativeId,
      ...parsed.data,
      status: "draft" as const
    };
    db.creatives.set(creativeId, creative);
    return reply.code(201).send(creative);
  });

  fastify.post("/utm-templates", { preHandler: [fastify.authenticate, fastify.authorize(["admin", "advertiser"])] }, async (request, reply) => {
    const parsed = utmTemplateBody.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: parsed.error.message });
    }

    const templateId = id("utm");
    const template = { id: templateId, ...parsed.data };
    db.utmTemplates.set(templateId, template);
    return reply.code(201).send(template);
  });

  fastify.post("/creatives/:creativeId/utm-link", { preHandler: [fastify.authenticate, fastify.authorize(["admin", "advertiser"])] }, async (request, reply) => {
    const params = z.object({ creativeId: z.string() }).safeParse(request.params);
    const body = z.object({ templateId: z.string() }).safeParse(request.body);
    if (!params.success || !body.success) {
      return reply.code(400).send({ message: "Invalid request" });
    }

    const creative = db.creatives.get(params.data.creativeId);
    if (!creative) {
      return reply.code(404).send({ message: "Creative not found" });
    }

    const adGroup = db.adGroups.get(creative.adGroupId);
    if (!adGroup) {
      return reply.code(404).send({ message: "Ad group not found" });
    }

    const campaign = db.campaigns.get(adGroup.campaignId);
    if (!campaign) {
      return reply.code(404).send({ message: "Campaign not found" });
    }

    const template = db.utmTemplates.get(body.data.templateId);
    if (!template) {
      return reply.code(404).send({ message: "UTM template not found" });
    }

    const generatedUrl = appendUtmParams(
      creative.destinationUrl,
      {
        source: template.source,
        medium: template.medium,
        campaign: template.campaign,
        term: template.term,
        content: template.content
      },
      {
        campaignSlug: slugify(campaign.name),
        adGroupSlug: slugify(adGroup.name),
        creativeSlug: slugify(creative.name)
      }
    );

    return reply.send({ creativeId: creative.id, generatedUrl });
  });
};

export default campaignsRoutes;
