import { AdGroup, Campaign, Creative, TrackingEvent, UtmTemplate } from "@dsp/shared";

interface UserRecord {
  id: string;
  email: string;
  password: string;
  role: "admin" | "advertiser";
}

export const db = {
  users: new Map<string, UserRecord>(),
  campaigns: new Map<string, Campaign>(),
  adGroups: new Map<string, AdGroup>(),
  creatives: new Map<string, Creative>(),
  utmTemplates: new Map<string, UtmTemplate & { id: string; advertiserId: string }>(),
  trackingEvents: new Array<TrackingEvent>()
};

db.users.set("user_admin", {
  id: "user_admin",
  email: "admin@dsp.local",
  password: "admin123",
  role: "admin"
});

db.users.set("user_adv_1", {
  id: "user_adv_1",
  email: "advertiser@dsp.local",
  password: "advertiser123",
  role: "advertiser"
});

export function id(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
