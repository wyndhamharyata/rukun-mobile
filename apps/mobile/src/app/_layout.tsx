import "@/crypto";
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
import { forgetMe, loadMe, useMe, useMember } from "@/me";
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
  const member = useMember();
  const named = !!data && isNamed(data.user);

  // Forget only once the session has answered: forgetMe also drops the member row kept for offline starts.
  useEffect(() => {
    if (named) void loadMe();
    else if (!isPending) forgetMe();
  }, [named, isPending, data?.user.id]);

  // Only the first session load holds the splash. A later refetch must not unmount the stack.
  const booted = useRef(false);
  if (!isPending) booted.current = true;
  const ready = loaded && booted.current;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const stack = (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="j/[code]/index" />
      <Stack.Screen name="j/[code]/pick-member" />
      <Stack.Protected guard={!data}>
        <Stack.Screen name="login" />
        <Stack.Screen name="check-whatsapp" />
        <Stack.Screen name="login-code" />
        <Stack.Screen name="m" />
      </Stack.Protected>
      <Stack.Protected guard={!!data && !named}>
        <Stack.Screen name="name" />
      </Stack.Protected>
      <Stack.Protected guard={named && me === null}>
        <Stack.Screen name="start" />
        <Stack.Screen name="new-family" />
      </Stack.Protected>
      <Stack.Protected guard={!!member}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="display" />
        <Stack.Screen name="add-room" />
        <Stack.Screen name="room/[id]" />
        <Stack.Screen name="invite-members" />
        <Stack.Screen name="add-member" />
        <Stack.Screen name="new-task" />
        <Stack.Screen name="new-event" />
        <Stack.Screen name="event/[id]" />
        <Stack.Screen name="plus" />
        <Stack.Screen name="search" />
        <Stack.Screen name="news/[id]" />
        <Stack.Screen name="reply/[id]" />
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
