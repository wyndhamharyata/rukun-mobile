import { Redirect } from "expo-router";
import { authClient } from "@/auth";

/** Where the guards in _layout.tsx send everyone: the first screen the account may see. */
export default function Index() {
  const { data } = authClient.useSession();
  if (!data) return <Redirect href="/masuk" />;
  if (data.user.name === data.user.phoneNumber) return <Redirect href="/nama" />;
  return <Redirect href="/mulai" />;
}
