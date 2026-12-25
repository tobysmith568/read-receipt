import { z } from "zod";

/** A single email address, so that a list of recipients can never reach the mail transport. */
export const emailAddressSchema = z.string().trim().pipe(z.email());
