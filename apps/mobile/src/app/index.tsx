import { Redirect } from "expo-router";
import { authClient, isNamed } from "@/auth";
import { readHeldInvite } from "@/invite";
import { loadMe, useMe, wasCreated } from "@/me";
import { FullScreenError } from "@/ui/FullScreenError";
import { Header } from "@/ui/Header";

/** The first screen _layout.tsx lets this account see. */
export default function Index() {
  const { data } = authClient.useSession();
  const me = useMe();

  if (!data) return <Redirect href="/masuk" />;
  if (!isNamed(data.user)) return <Redirect href="/nama" />;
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

  if (code) return <Redirect href={{ pathname: "/j/[code]", params: { code } }} />;
  if (me === null) return <Redirect href="/mulai" />;

  return <Redirect href={wasCreated() ? "/undang" : "/ruang"} />;
}
