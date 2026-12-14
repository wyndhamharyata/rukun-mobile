import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { Platform } from "react-native";
import { callApi } from "./api";

/** Asks once for permission, then hands this device's Expo token to the API. A refusal or a failure only skips push. */
export async function registerPush(familyId: string): Promise<void> {
  const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;

  // shortcut: no EAS project id yet, so no Expo token. Push starts once app.json has extra.eas.projectId and FCM keys.
  if (Platform.OS === "web" || !projectId) return;

  try {
    const { granted } = await Notifications.requestPermissionsAsync();

    if (!granted) return;

    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });

    await callApi(`/api/f/${familyId}/push-token`, { method: "PUT", body: { token: data } });
  } catch {}
}

/** D6: tapping push 10 opens Hari ini. */
export function openPushTaps(): () => void {
  if (Platform.OS === "web") return () => {};

  const open = (response: Notifications.NotificationResponse | null) => {
    const url = response?.notification.request.content.data?.url;

    if (url === "/today") router.push("/today");
  };

  open(Notifications.getLastNotificationResponse());

  const subscription = Notifications.addNotificationResponseReceivedListener(open);

  return () => subscription.remove();
}
