import type { APIRoute } from "astro";
import { z } from "zod";
import { firstEmailAsHtml } from "../../emails/first-email";
import { getDomainForRequest } from "../../utils/domain";
import { sendHtml } from "../../utils/email";
import { emailAddressSchema } from "../../utils/email-address";
import { getEnv } from "../../utils/env";
import { getCurrentTimestampUTC } from "../../utils/time";

export type SubmitRequest = {};

export interface SubmitResponse {
  success: boolean;
  error?: string;
}

const submitBodySchema = z.object({
  email: emailAddressSchema
});

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = submitBodySchema.safeParse(await request.json());

    if (!body.success) {
      return jsonResponse({ success: false }, 400);
    }

    await handleRequest(request, body.data.email);
    return jsonResponse({ success: true }, 200);
  } catch (error) {
    return jsonResponse(
      { success: false, ...(getEnv().dev.isDev && { error: describeError(error) }) },
      500
    );
  }
};

const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const handleRequest = async (request: Request, recipientEmailAddress: string) => {
  const currentDomain = getDomainForRequest(request);

  const recipientEmailAddressBase64 = encodeURIComponent(recipientEmailAddress);

  const timestamp = getCurrentTimestampUTC();

  const emailContentAsHtml = firstEmailAsHtml({
    domain: currentDomain,
    urlSafeEmail: recipientEmailAddressBase64,
    timestamp
  });

  await sendHtml(recipientEmailAddress, "Read Receipt", emailContentAsHtml);
};

const jsonResponse = (body: SubmitResponse, status: number): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
