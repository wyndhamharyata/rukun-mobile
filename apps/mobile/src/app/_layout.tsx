import {
  AtkinsonHyperlegibleMono_400Regular,
  AtkinsonHyperlegibleMono_700Bold,
} from "@expo-google-fonts/atkinson-hyperlegible-mono";
import {
  AtkinsonHyperlegibleNext_400Regular,
  AtkinsonHyperlegibleNext_600SemiBold,
  AtkinsonHyperlegibleNext_700Bold,
} from "@expo-google-fonts/atkinson-hyperlegible-next";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { authClient, isNamed } from "@/auth";
import { FamilyProvider } from "@/family";
import { forgetMe, loadMe, useMe } from "@/me";
import { color } from "@/ui/theme";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_600SemiBold,
    AtkinsonHyperlegibleNext_700Bold,
    AtkinsonHyperlegibleMono_400Regular,
    AtkinsonHyperlegibleMono_700Bold,
  });
  const { data, isPending } = authClient.useSession();
  const me = useMe();
  const named = !!data && isNamed(data.user);
  useEffect(() => {
    if (named) void loadMe();
    else forgetMe();
  }, [named, data?.user.id]);
  // Only the first session load holds the splash; later refetches (app focus) must not unmount the stack.
  const booted = useRef(false);
  if (!isPending) booted.current = true;
  const ready = loaded && booted.current;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  const member = typeof me === "object" && me !== null ? me : undefined;
  const stack = (
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="j/[code]/index" />
        <Stack.Screen name="j/[code]/siapa" />
        <Stack.Protected guard={!data}>
          <Stack.Screen name="masuk" />
          <Stack.Screen name="cek" />
          <Stack.Screen name="kode" />
          <Stack.Screen name="m" />
        </Stack.Protected>
        <Stack.Protected guard={!!data && !named}>
          <Stack.Screen name="nama" />
        </Stack.Protected>
        <Stack.Protected guard={named && me === null}>
          <Stack.Screen name="mulai" />
          <Stack.Screen name="keluarga-baru" />
        </Stack.Protected>
        <Stack.Protected guard={!!member}>
          <Stack.Screen name="ruang" />
          <Stack.Screen name="undang" />
          <Stack.Screen name="tambah-anggota" />
        </Stack.Protected>
      </Stack>
  );
  return (
    <>
      <StatusBar style="dark" />
      {member ? <FamilyProvider familyId={member.familyId}>{stack}</FamilyProvider> : stack}
    </>
  );
}
