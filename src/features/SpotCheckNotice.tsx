import { StyleSheet, Text } from 'react-native';

import { Card, spacing, useTheme } from '@/ui';

export function SpotCheckNotice({ message }: { message: string }) {
  const { colors } = useTheme();
  return (
    <Card variant="elevated" style={styles.card}>
      <Text style={[styles.title, { color: colors.text }]}>Проверка на КСО</Text>
      <Text style={[styles.body, { color: colors.textMuted }]}>{message}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
});
