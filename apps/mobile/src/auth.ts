import { expoClient } from "@better-auth/expo/client";
import { phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as storage from "./storage";

export const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

export const authClient = createAuthClient({
  baseURL: apiUrl,
  fetchOptions: { credentials: "include" },
  plugins: [expoClient({ scheme: "rukun", storagePrefix: "rukun", storage }), phoneNumberClient()],
});

export type LoginError =
  | "INVALID_OTP"
  | "OTP_EXPIRED"
  | "TOO_MANY_ATTEMPTS"
  | "OTP_NOT_FOUND"
  | "INVALID_PHONE_NUMBER"
  | "TOO_MANY_REQUESTS"
  | "NETWORK";

export async function callAuth(
  call: () => Promise<{ error: { code?: string } | null }>,
): Promise<LoginError | undefined> {
  try {
    const { error } = await call();

    return error ? ((error.code as LoginError | undefined) ?? "NETWORK") : undefined;
  } catch {
    return "NETWORK";
  }
}

export const loadSession = (): Promise<void> => authClient.$store.atoms.session.get().refetch();

/** Better Auth names a new phone account after its number. isNamed finds that case. */
export const isNamed = (user: { name: string; phoneNumber?: string | null }): boolean => user.name !== user.phoneNumber;
