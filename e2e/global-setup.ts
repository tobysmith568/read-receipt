import { startIpApiServer } from "./ip-api-server";
import { startMailServer } from "./mail-server";

export default async function globalSetup() {
  await startMailServer();
  await startIpApiServer();
}
