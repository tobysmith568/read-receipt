import { stopIpApiServer } from "./ip-api-server";
import { stopMailServer } from "./mail-server";

export default async function globalTeardown() {
  await stopMailServer();
  await stopIpApiServer();
}
