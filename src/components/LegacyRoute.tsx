import React, { useMemo } from 'react';
import type { ComponentType } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';

type LegacyScreenProps = {
  navigation: any;
  route: any;
  [key: string]: unknown;
};

export function createLegacyRoute(
  Screen: ComponentType<LegacyScreenProps>,
  screenProps: Record<string, unknown> = {}
) {
  function LegacyRoute() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const router = useRouter();

    const legacyNavigation = useMemo(
      () => new Proxy(navigation, {
        get(target, property, receiver) {
          if (property === 'canGoBack' && route.name === 'login') {
            return () => target.canGoBack() || Boolean(target.getParent()?.canGoBack());
          }

          if (property === 'navigate') {
            return (name: string, params?: object, options?: object) => {
              if (name === 'Login') {
                return router.navigate('/(auth)/login');
              }
              if (name === 'Home') {
                return router.navigate('/');
              }
              if (route.name === 'login') {
                if (name === 'Consultations') return router.replace('/(app)/Consultations');
              }
              if (route.name === 'index' || route.name === 'home' || route.name === 'profile') {
                if (name === 'Consultations') return router.navigate('/(app)/Consultations');
                if (name === 'Hoy') return router.navigate('/(app)/Hoy');
              }
              return target.navigate(name, params, options);
            };
          }

          if (property === 'reset') {
            return (state: any) => {
              if (state?.routes?.length === 1 && state.routes[0].name === 'Home') {
                return router.replace('/');
              }
              return target.reset(state);
            };
          }

          const value = Reflect.get(target, property, receiver);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      }),
      [navigation, route.name, router]
    );

    return <Screen {...screenProps} navigation={legacyNavigation} route={route} />;
  }

  return LegacyRoute;
}
