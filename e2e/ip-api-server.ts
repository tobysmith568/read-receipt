import http from "node:http";

export const IP_API_PORT = 4527;

export const stubbedIpData = {
  status: "success",
  country: "Stubland",
  countryCode: "SL",
  region: "STB",
  regionName: "Stubshire",
  city: "Stubville",
  zip: "ST1 1UB",
  lat: 1.23,
  lon: 4.56,
  isp: "Stub Internet",
  mobile: false,
  proxy: false
};

let server: http.Server | undefined;

// Stands in for ip-api.com, so that the e2e suite doesn't depend on a rate
// limited third party. The app is pointed here with IP_API_URL.
export const startIpApiServer = async () => {
  server = http.createServer((_req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(stubbedIpData));
  });

  await new Promise<void>(resolve => server?.listen(IP_API_PORT, resolve));
};

export const stopIpApiServer = async () => {
  await new Promise<void>(resolve => (server ? server.close(() => resolve()) : resolve()));
};
