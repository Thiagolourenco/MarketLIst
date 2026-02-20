import React from 'react';
import { View, StyleSheet } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { BottomTabBar, TabRoute } from './BottomTabBar';

interface AppScreenWrapperProps {
  children: React.ReactNode;
}

/**
 * Telas onde o BottomTabBar é exibido:
 * - Home: /(app)/home
 * - List (listas de compras): /(app)/list
 * - Calendar/Week: /(app)/week e /(app)/week/[weekId]
 * - Profile: /(app)/settings
 */
const TAB_BAR_WHITELIST: { test: (path: string) => boolean; route: TabRoute }[] = [
  { test: (p) => /^\/\(app\)\/home\/?$/.test(p) || p === '/home', route: 'home' },
  { test: (p) => /^\/\(app\)\/list\/?$/.test(p) || p === '/list', route: 'list' },
  { test: (p) => /^\/\(app\)\/week\/?$/.test(p) || p === '/week', route: 'calendar' },
  {
    // week/[weekId] - exclui week/generate (tela de loading)
    test: (p) =>
      (/^\/\(app\)\/week\/(?!generate$)[^/]+\/?$/.test(p) ||
        /^\/week\/(?!generate$)[^/]+/.test(p)),
    route: 'calendar',
  },
  { test: (p) => /^\/\(app\)\/settings\/?$/.test(p) || p === '/settings', route: 'profile' },
];

function getActiveRoute(pathname: string): TabRoute {
  const path = pathname || '';
  for (const { test, route } of TAB_BAR_WHITELIST) {
    if (test(path)) return route;
  }
  return 'home';
}

function shouldShowBottomTab(pathname: string): boolean {
  const path = pathname || '';
  return TAB_BAR_WHITELIST.some(({ test }) => test(path));
}

export function AppScreenWrapper({ children }: AppScreenWrapperProps) {
  const pathname = usePathname();
  const router = useRouter();

  const activeRoute = getActiveRoute(pathname);

  const handleRouteChange = (route: TabRoute) => {
    if (activeRoute === route) return;

    switch (route) {
      case 'home':
        router.replace('/(app)/home');
        break;
      case 'list':
        router.replace('/(app)/list');
        break;
      case 'calendar':
        router.replace('/(app)/week');
        break;
      case 'profile':
        router.replace('/(app)/settings');
        break;
    }
  };

  const showBottomTab = shouldShowBottomTab(pathname);

  return (
    <View style={styles.container}>
      {children}
      {showBottomTab && (
        <BottomTabBar
          activeRoute={activeRoute}
          onRouteChange={handleRouteChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
