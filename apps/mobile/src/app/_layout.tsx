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
import { authClient } from "@/auth";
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
  // Only the first session load holds the splash; later refetches (app focus) must not unmount the stack.
  const booted = useRef(false);
  if (!isPending) booted.current = true;
  const ready = loaded && booted.current;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  // Better Auth names a new phone account after its number until A3 saves a real name.
  const named = !!data && data.user.name !== data.user.phoneNumber;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!data}>
          <Stack.Screen name="masuk" />
          <Stack.Screen name="cek" />
          <Stack.Screen name="kode" />
          <Stack.Screen name="m" />
        </Stack.Protected>
        <Stack.Protected guard={!!data && !named}>
          <Stack.Screen name="nama" />
        </Stack.Protected>
        <Stack.Protected guard={named}>
          <Stack.Screen name="mulai" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
