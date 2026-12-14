import { Redirect } from "expo-router";
import { authClient, isNamed } from "@/auth";
import { readHeldInvite } from "@/invite";
import { loadMe, setJoined, useMe, wasCreated, wasJoined } from "@/me";
import { FullScreenError } from "@/ui/FullScreenError";
import { Header } from "@/ui/Header";

/** The first screen _layout.tsx lets this account see. */
export default function Index() {
  const { data } = authClient.useSession();
  const me = useMe();

  if (!data) return <Redirect href="/login" />;
  if (!isNamed(data.user)) return <Redirect href="/name" />;
  if (me === "loading") return null;

  if (me === "offline") {
    return (
      <FullScreenError
        header={<Header title="Rukun" />}
        title="Belum tersambung"
        line="Periksa internet, lalu coba lagi."
        action="COBA LAGI"
        onAction={() => void loadMe()}
      />
    );
  }

  const code = readHeldInvite();

  if (me !== null && wasJoined()) {
    setJoined(false);
    return <Redirect href={{ pathname: "/display", params: { first: "1" } }} />;
  }

  if (code) return <Redirect href={{ pathname: "/j/[code]", params: { code } }} />;
  if (me === null) return <Redirect href="/start" />;

  return <Redirect href={wasCreated() ? "/invite-members" : me.display === "simple" ? "/today" : "/rooms"} />;
}
