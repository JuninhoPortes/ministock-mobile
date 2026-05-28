import { StyleSheet, Text, View } from 'react-native';

import { borderRadius, colors, fontSize, spacing } from '../styles/theme';

type ErrorMessageProps = {
  message: string;
};

export function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  text: {
    color: colors.danger,
    fontSize: fontSize.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
});