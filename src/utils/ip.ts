import axios from "axios";
import { getEnv } from "./env";

export interface IpResponse {
  status: string;
  country: string;
  countryCode: string;
  region: string;
  regionName: string;
  city: string;
  zip: string;
  lat: number;
  lon: number;
  isp: string;
  mobile: boolean;
  proxy: boolean;
}

const ipApiTimeoutMs = 3000;

export const getIpFromRequest = (request: Request): string => {
  const env = getEnv();

  if (env.dev.ip) {
    return env.dev.ip;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim();

  if (!ip) {
    throw new Error("Could not get IP address");
  }

  return ip;
};

const describeFailure = (error: unknown): string => {
  const { response, code } = error as { response?: { status?: number }; code?: string };

  if (response?.status === 429) {
    return "rate limited (429)";
  }

  return response?.status ? `status ${response.status}` : (code ?? "unknown error");
};

// The location is a nice-to-have: the second email still has to be sent without
// it, so a slow, rate limited or unavailable IP API must never throw from here.
export const getIpData = async (ip: string): Promise<IpResponse | undefined> => {
  const url = `${getEnv().ipApi.url}/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,isp,mobile,proxy`;

  try {
    const result = await axios.get<IpResponse>(url, { timeout: ipApiTimeoutMs });

    if (result.status !== 200) {
      return undefined;
    }

    return result.data;
  } catch (error) {
    // Only ever log the status or code: the full error includes the user's IP
    console.warn(`IP API lookup failed: ${describeFailure(error)}`);
    return undefined;
  }
};
