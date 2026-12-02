import React from 'react';
import type { ReactNode } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../hooks/useAuth';

type SessionGuardProps = { children: ReactNode };

export default function SessionGuard({ children }: SessionGuardProps) {
  const { session, loading, error, refresh } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text>No se pudo leer la sesión: {error.message}</Text>
        <TouchableOpacity onPress={() => { void refresh(); }} accessibilityRole="button">
          <Text style={{ marginTop: 16 }}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  return children;
}
