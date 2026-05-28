import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '../styles/theme';

export function ProductListScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Produtos</Text>
      <Text style={styles.subtitle}>Tela de listagem de produtos</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
});