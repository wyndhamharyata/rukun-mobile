import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { NavBar, type Tab } from "@/ui/NavBar";
import { color } from "@/ui/theme";

const TABS: Tab[] = ["today", "rooms", "me"];

function TabsBar({ state, navigateToTab }: BottomTabBarProps) {
  const active = TABS.find((tab) => tab === state.routes[state.index].name) ?? "rooms";

  const go = (tab: Tab) => {
    const route = state.routes.find((item) => item.name === tab);

    if (route) navigateToTab(route.key);
  };

  return <NavBar active={active} onChange={go} />;
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabsBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}
    >
      <Tabs.Screen name="today" />
      <Tabs.Screen name="rooms" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}
