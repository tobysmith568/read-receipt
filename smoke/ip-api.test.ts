import { describe, expect, it } from "bun:test";
import { z } from "zod";
import { getIpData } from "../src/utils/ip";

// Calls the real ip-api.com, unlike every other test. It runs on a schedule
// rather than on PRs or deployments, so that an outage can't block either.
describe("ip-api.com", () => {
  const publicIp = "95.150.202.188";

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

  it("should return the data that the second email shows", async () => {
    const result = await getIpData(publicIp);

    expect(() => ipDataSchema.parse(result)).not.toThrow();
  });
});
