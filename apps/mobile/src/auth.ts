import { expoClient } from "@better-auth/expo/client";
import { phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

/** Local runs reach the Worker through `adb reverse tcp:8787 tcp:8787`. Deployed builds set EXPO_PUBLIC_API_URL. */
export const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

export const authClient = createAuthClient({
  baseURL: apiUrl,
  plugins: [expoClient({ scheme: "rukun", storagePrefix: "rukun", storage: SecureStore }), phoneNumberClient()],
});

/** Better Auth's error codes for the phone flow, as the screens branch on them. */
export type LoginError =
  "INVALID_OTP" | "OTP_EXPIRED" | "TOO_MANY_ATTEMPTS" | "OTP_NOT_FOUND" | "INVALID_PHONE_NUMBER" | "NETWORK";

/** Runs one auth call. Answers undefined on success, else the error code; no answer at all is NETWORK. */
export async function attempt(
  call: () => Promise<{ error: { code?: string } | null }>,
): Promise<LoginError | undefined> {
  try {
    const { error } = await call();
    return error ? ((error.code as LoginError | undefined) ?? "NETWORK") : undefined;
  } catch {
    return "NETWORK";
  }
}

/** The session guards in app/_layout.tsx follow this atom; a login or a new name refetches it instead of navigating. */
export const refreshSession = (): Promise<void> => authClient.$store.atoms.session.get().refetch();

/** Better Auth names a new phone account after its number until A3 saves a real name. */
export const isNamed = (user: { name: string; phoneNumber?: string | null }): boolean => user.name !== user.phoneNumber;
