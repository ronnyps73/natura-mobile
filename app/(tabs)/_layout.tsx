import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import SessionGuard from '../../src/components/SessionGuard';

export default function TabsLayout() {
  return (
    <SessionGuard>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#7EBAE4',
          tabBarInactiveTintColor: '#7A8390',
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: 'Inicio',
            tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Perfil',
            tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" color={color} size={size} />,
          }}
        />
      </Tabs>
    </SessionGuard>
  );
}
