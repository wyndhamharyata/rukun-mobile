import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber } from "better-auth/plugins";
import { env } from "cloudflare:workers";
import * as v from "valibot";
import { db } from "./db";
import { sendWhatsApp } from "./wa";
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
      // D8: the login link goes out on WhatsApp, simulated. The log keeps it too, as production's only channel.
      sendOTP: async ({ phoneNumber, code }) => {
        console.log(`login link: ${toLoginLink(phoneNumber, code)} (code ${code})`);
        await sendWhatsApp({
          phone: phoneNumber,
          kind: "login",
          body: `Link masuk Rukun Anda: ${toLoginLink(phoneNumber, code)}\nAtau ketik kode ${code}. Berlaku 15 menit.`,
        });
      },
      phoneNumberValidator: (phone) => v.is(phoneSchema, phone),
      signUpOnVerification: { getTempEmail: (phone) => `${phone.replace("+", "")}@phone.rukun.invalid` },
    }),
  ],
});
