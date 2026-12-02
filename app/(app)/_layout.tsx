import { Stack } from 'expo-router';
import SessionGuard from '../../src/components/SessionGuard';

export default function AppRoutesLayout() {
  return (
    <SessionGuard>
      <Stack screenOptions={{ headerShown: false }} />
    </SessionGuard>
  );
}
