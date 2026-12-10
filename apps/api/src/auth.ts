import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber } from "better-auth/plugins";
import { env } from "cloudflare:workers";
import { db } from "./db";
import * as schema from "./db/schema";

// 1.1a replaces sendOTP with the login link, phone normalisation and the Indonesian-number check.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL as string | undefined,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  trustedOrigins: ["rukun://"],
  advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  plugins: [
    expo(),
    phoneNumber({
      expiresIn: 15 * 60,
      allowedAttempts: 3,
      sendOTP: ({ phoneNumber, code }) => console.log(`login code for ${phoneNumber}: ${code}`),
      signUpOnVerification: { getTempEmail: (phone) => `${phone.replace("+", "")}@phone.rukun.invalid` },
    }),
  ],
});
