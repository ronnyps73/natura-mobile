import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ErrorBannerProps {
  messages: string[];
}

export default function ErrorBanner({ messages }: ErrorBannerProps) {
  if (messages.length === 0) return null;

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Ionicons name="alert-circle-outline" size={20} color="#B42318" />
      <Text style={styles.message}>{messages.join('\n')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF3F2',
    borderColor: '#FDA29B',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  message: {
    flex: 1,
    color: '#B42318',
    fontSize: 13,
    lineHeight: 18,
    marginLeft: 8,
  },
});
