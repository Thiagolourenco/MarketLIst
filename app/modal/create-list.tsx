import { StyleSheet, View, Text } from 'react-native';
import { useI18n } from '@/src/core/i18n';

export default function CreateListModal() {
  const { tr } = useI18n();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr("Create List Modal")}</Text>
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
