import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '../styles/theme';

export function LoginScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>MiniStock Mobile</Text>
      <Text style={styles.subtitle}>Tela de login</Text>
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
    color: colors.primary,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
});