import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber } from "better-auth/plugins";
import { env } from "cloudflare:workers";
import * as v from "valibot";
import { db } from "./db";
import * as schema from "./db/schema";

export const phoneSchema = v.pipe(v.string(), v.regex(/^\+628\d{8,11}$/));

export const toLoginLink = (phoneNumber: string, code: string): string =>
  `https://rukun.mwyndham.dev/m#${phoneNumber.slice(1)}-${code}`;

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL as string | undefined,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  trustedOrigins: ["rukun://", ...(env.WEB_ORIGIN ? [env.WEB_ORIGIN] : [])],
  advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  plugins: [
    expo(),
    phoneNumber({
      expiresIn: 15 * 60,
      allowedAttempts: 3,
      // shortcut: S1 prints the message to the Worker log. WhatsApp or SMS delivery is decision D8.
      sendOTP: ({ phoneNumber, code }) => console.log(`login link: ${toLoginLink(phoneNumber, code)} (code ${code})`),
      phoneNumberValidator: (phone) => v.is(phoneSchema, phone),
      signUpOnVerification: { getTempEmail: (phone) => `${phone.replace("+", "")}@phone.rukun.invalid` },
    }),
  ],
});
