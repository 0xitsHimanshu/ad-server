export type Role = "advertiser" | "admin";

export type BidStrategy = "CPC" | "CPM";

export interface Targeting {
  countries?: string[];
  devices?: ("mobile" | "desktop" | "tablet" | "ctv")[];
  audienceSegments?: string[];
}

export interface Campaign {
  id: string;
  advertiserId: string;
  name: string;
  objective: string;
  status: "draft" | "active" | "paused" | "archived";
  dailyBudgetMicros: number;
  totalBudgetMicros: number;
  startAt: string;
  endAt: string;
}

export interface AdGroup {
  id: string;
  campaignId: string;
  name: string;
  bidStrategy: BidStrategy;
  bidAmountMicros: number;
  targeting: Targeting;
  status: "draft" | "active" | "paused";
}

export interface Creative {
  id: string;
  adGroupId: string;
  name: string;
  type: "banner" | "video" | "native";
  destinationUrl: string;
  assetUrl: string;
  status: "draft" | "active" | "paused";
}

export interface UtmTemplate {
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export interface TrackingEvent {
  eventType: "impression" | "click" | "conversion";
  timestamp: string;
  requestId: string;
  campaignId: string;
  adGroupId: string;
  creativeId: string;
  userId?: string;
  geoCountry?: string;
  device?: string;
  revenueMicros?: number;
  costMicros?: number;
}

export interface OpenRtbImp {
  id: string;
  bidfloor?: number;
}

export interface OpenRtbDevice {
  ua?: string;
  ip?: string;
  geo?: { country?: string };
  devicetype?: number;
}

export interface OpenRtbUser {
  id?: string;
  buyeruid?: string;
}

export interface OpenRtbBidRequest {
  id: string;
  imp: OpenRtbImp[];
  device?: OpenRtbDevice;
  user?: OpenRtbUser;
  tmax?: number;
}

export interface OpenRtbBidResponse {
  id: string;
  seatbid: Array<{
    bid: Array<{
      id: string;
      impid: string;
      price: number;
      adid: string;
      crid: string;
      nurl: string;
      adm: string;
    }>;
  }>;
  cur?: string;
}

export interface UtmContext {
  campaignSlug: string;
  adGroupSlug: string;
  creativeSlug: string;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function appendUtmParams(url: string, template: UtmTemplate, context: UtmContext): string {
  const parsed = new URL(url);
  const uniqueContent = template.content ?? `${context.adGroupSlug}_${context.creativeSlug}`;

  parsed.searchParams.set("utm_source", template.source);
  parsed.searchParams.set("utm_medium", template.medium);
  parsed.searchParams.set("utm_campaign", template.campaign || context.campaignSlug);
  if (template.term) {
    parsed.searchParams.set("utm_term", template.term);
  }
  parsed.searchParams.set("utm_content", uniqueContent);

  return parsed.toString();
}
