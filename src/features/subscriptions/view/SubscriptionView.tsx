import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useI18n } from '@/src/core/i18n';

export function SubscriptionView() {
  const { tr } = useI18n();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr("Subscription View")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAFAF9',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
