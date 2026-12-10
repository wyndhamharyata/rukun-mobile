import { Redirect } from "expo-router";
import { authClient, isNamed } from "@/auth";
import { heldInvite } from "@/invite";
import { loadMe, useMe, wasCreated } from "@/me";
import { FullScreenError } from "@/ui/FullScreenError";
import { Header } from "@/ui/Header";

/** Where the guards in _layout.tsx send everyone: the first screen the account may see. */
export default function Index() {
  const { data } = authClient.useSession();
  const me = useMe();
  if (!data) return <Redirect href="/masuk" />;
  if (!isNamed(data.user)) return <Redirect href="/nama" />;
  if (me === undefined) return null;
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
  const code = heldInvite();
  if (code) return <Redirect href={{ pathname: "/j/[code]", params: { code } }} />;
  if (me === null) return <Redirect href="/mulai" />;
  return <Redirect href={wasCreated() ? "/undang" : "/ruang"} />;
}
