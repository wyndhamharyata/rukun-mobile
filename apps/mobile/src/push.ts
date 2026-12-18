import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";
import { callApi } from "./api";

let token: string | undefined;

// Show a push as a banner even while the app is open.
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function loadPushToken(familyId: string): Promise<void> {
  const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;

  if (Platform.OS === "web" || !projectId) return;

  try {
    const { granted } = await Notifications.requestPermissionsAsync();

    if (!granted) return;

    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });

    await callApi(`/api/f/${familyId}/push-token`, { method: "PUT", body: { token: data } });
    token = data;
  } catch {}
}

export async function forgetPushToken(familyId: string): Promise<void> {
  if (!token) return;

  try {
    await callApi(`/api/f/${familyId}/push-token`, { method: "DELETE", body: { token } });
  } catch {}

  token = undefined;
}

export function usePushTaps(): void {
  useEffect(() => {
    if (Platform.OS === "web") return;

    const open = (response: Notifications.NotificationResponse | null) => {
      const url = response?.notification.request.content.data?.url;

      if (url === "/today") router.push("/today");
    };

    const last = Notifications.getLastNotificationResponse();
    open(last);

    if (last) Notifications.clearLastNotificationResponse();

    const subscription = Notifications.addNotificationResponseReceivedListener(open);

    return () => subscription.remove();
  }, []);
}
