import { beforeEach, describe, expect, it, mock } from "bun:test";
import { isolatedModuleMock } from "../../../test-support/isolated-module-mock";
import type { Env, getEnv as GetEnv } from "../../../utils/env";
import type { getIpData as GetIpData, IpResponse } from "../../../utils/ip";
import { GET } from "./ip";

describe("IP health API", () => {
  const mockedGetEnv = isolatedModuleMock("src/utils/env", () => ({
    getEnv: mock<typeof GetEnv>()
  })).getEnv;

  const mockedGetIpData = isolatedModuleMock("src/utils/ip", () => ({
    getIpData: mock<typeof GetIpData>()
  })).getIpData;

  const token = "the-token";

  const ipData: IpResponse = {
    status: "success",
    country: "United States",
    countryCode: "US",
    region: "VA",
    regionName: "Virginia",
    city: "Ashburn",
    zip: "20149",
    lat: 39.03,
    lon: -77.5,
    isp: "Google LLC",
    mobile: false,
    proxy: false
  };

  const callWith = (authorization?: string) => {
    const request = new Request("http://example.com/api/health/ip", {
      headers: authorization ? { authorization } : {}
    });

    return GET({ request } as Parameters<typeof GET>[0]);
  };

  beforeEach(() => {
    mockedGetEnv.mockReset().mockReturnValue({ healthCheck: { token } } as Env);
    mockedGetIpData.mockReset().mockResolvedValue(ipData);
  });

  it("should return 200 if the ip data can be fetched", async () => {
    const response = await callWith(`Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("should return 503 if the ip data cannot be fetched", async () => {
    mockedGetIpData.mockResolvedValue(undefined);

    const response = await callWith(`Bearer ${token}`);

    expect(response.status).toBe(503);
  });

  it("should return 503 if the ip data is not the expected shape", async () => {
    mockedGetIpData.mockResolvedValue({ status: "fail" } as IpResponse);

    const response = await callWith(`Bearer ${token}`);

    expect(response.status).toBe(503);
  });

  [undefined, token, "Bearer wrong", "Bearer ", `Bearer ${token}x`].forEach(authorization =>
    it(`should return 401 without calling the ip api for a bad authorization header (${authorization})`, async () => {
      const response = await callWith(authorization);

      expect(response.status).toBe(401);
      expect(mockedGetIpData).not.toHaveBeenCalled();
    })
  );

  it("should return 404 without calling the ip api if no token is configured", async () => {
    mockedGetEnv.mockReturnValue({ healthCheck: { token: undefined } } as Env);

    const response = await callWith("Bearer ");

    expect(response.status).toBe(404);
    expect(mockedGetIpData).not.toHaveBeenCalled();
  });
});
