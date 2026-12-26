import { createHash, timingSafeEqual } from "node:crypto";
import type { APIRoute } from "astro";
import { z } from "zod";
import { getEnv } from "../../../utils/env";
import { getIpData } from "../../../utils/ip";

// Any public IP will do, this one is Google's DNS server
const lookupIp = "8.8.8.8";

const ipDataSchema = z.object({
  status: z.literal("success"),
  country: z.string(),
  countryCode: z.string(),
  region: z.string(),
  regionName: z.string(),
  city: z.string(),
  zip: z.string(),
  lat: z.number(),
  lon: z.number(),
  isp: z.string(),
  mobile: z.boolean(),
  proxy: z.boolean()
});

// Reports whether this deployment can currently get location data. It needs a
// token because every call spends some of the IP API's rate limit.
export const GET: APIRoute = async ({ request }) => {
  const { token } = getEnv().healthCheck;

  if (!token) {
    return respond(404);
  }

  if (!matches(request.headers.get("authorization") ?? "", `Bearer ${token}`)) {
    return respond(401);
  }

  const ipData = await getIpData(lookupIp);

  return respond(ipDataSchema.safeParse(ipData).success ? 200 : 503);
};

// Hashing first gives timingSafeEqual the equal lengths that it requires
const matches = (actual: string, expected: string): boolean =>
  timingSafeEqual(sha256(actual), sha256(expected));

const sha256 = (value: string): Buffer => createHash("sha256").update(value).digest();

const respond = (status: number): Response =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });
