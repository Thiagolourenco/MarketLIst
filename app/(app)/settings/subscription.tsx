import { StyleSheet, View, Text } from 'react-native';
import { useI18n } from '@/src/core/i18n';

export default function SubscriptionScreen() {
  const { tr } = useI18n();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr("Subscription")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
