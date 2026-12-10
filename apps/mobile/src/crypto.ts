import { getRandomValues, randomUUID } from "expo-crypto";

const runtime = globalThis as { crypto?: { getRandomValues: typeof getRandomValues; randomUUID: typeof randomUUID } };

// Hermes has no Web Crypto. TanStack DB makes transaction ids with it, and the phone makes message ids.
runtime.crypto ??= { getRandomValues, randomUUID };
