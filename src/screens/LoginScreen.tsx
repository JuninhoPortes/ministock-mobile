import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { ErrorMessage } from '../components/ErrorMessage';
import { useAuth } from '../contexts/AuthContext';
import {
    borderRadius,
    colors,
    fontSize,
    shadow,
    spacing,
} from '../styles/theme';

export function LoginScreen() {
    const { signIn } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);

    async function handleLogin() {
        if (!username.trim() || !password.trim()) {
            setErrorMessage('Informe o usuário e a senha para continuar.');
            return;
        }

        try {
            setIsSubmitting(true);
            setErrorMessage('');

            await signIn({
                username: username.trim(),
                password: password.trim(),
            });
        } catch (error) {
            if (error instanceof Error) {
                setErrorMessage(error.message);
            } else {
                setErrorMessage('Não foi possível realizar o login. Tente novamente.');
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>MS</Text>
                    </View>

                    <Text style={styles.title}>MiniStock Mobile</Text>
                    <Text style={styles.subtitle}>
                        Acesse sua conta para gerenciar o catálogo de produtos.
                    </Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.label}>Usuário</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="emilys"
                        placeholderTextColor={colors.textSecondary}
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!isSubmitting}
                        onFocus={() => setIsInputFocused(true)}
                        onBlur={() => setIsInputFocused(false)}
                    />

                    <Text style={styles.label}>Senha</Text>
                    <View style={styles.passwordContainer}>
                        <TextInput
                            style={styles.passwordInput}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!isPasswordVisible}
                            editable={!isSubmitting}
                            onFocus={() => setIsInputFocused(true)}
                            onBlur={() => setIsInputFocused(false)}
                        />

                        <TouchableOpacity
                            style={styles.passwordToggle}
                            onPress={() => setIsPasswordVisible((current) => !current)}
                            disabled={isSubmitting}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.passwordToggleIcon}>
                                {isPasswordVisible ? '🙈' : '👁'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <ErrorMessage message={errorMessage} />

                    <TouchableOpacity
                        style={[styles.button, isSubmitting && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={isSubmitting}
                        activeOpacity={0.85}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator color={colors.textLight} />
                        ) : (
                            <Text style={styles.buttonText}>Entrar</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.credentialsBox}>
                    <Text style={styles.credentialsTitle}>Credenciais de teste</Text>
                    <Text style={styles.credentialsText}>Usuário: emilys</Text>
                    <Text style={styles.credentialsText}>Senha: emilyspass</Text>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
    },
    header: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    logoContainer: {
        width: 76,
        height: 76,
        borderRadius: 38,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        marginBottom: spacing.md,
        ...shadow,
    },
    logoText: {
        color: colors.textLight,
        fontSize: fontSize.lg,
        fontWeight: '800',
    },
    title: {
        fontSize: fontSize.xl,
        fontWeight: '800',
        color: colors.text,
        textAlign: 'center',
    },
    subtitle: {
        marginTop: spacing.sm,
        fontSize: fontSize.md,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    card: {
        width: '100%',
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.sm,
        ...shadow,
    },
    label: {
        fontSize: fontSize.sm,
        fontWeight: '700',
        color: colors.text,
    },
    input: {
        width: '100%',
        height: 50,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        marginBottom: spacing.sm,
        backgroundColor: colors.background,
        color: colors.text,
        fontSize: fontSize.md,
    },
    passwordContainer: {
        height: 50,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        backgroundColor: colors.background,
        flexDirection: 'row',
        alignItems: 'center',
    },
    passwordInput: {
        flex: 1,
        height: '100%',
        paddingHorizontal: spacing.md,
        color: colors.text,
        fontSize: fontSize.md,
    },
    passwordToggle: {
        width: 52,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    passwordToggleIcon: {
        fontSize: 20,
    },
    button: {
        height: 52,
        marginTop: spacing.sm,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: colors.textLight,
        fontSize: fontSize.md,
        fontWeight: '800',
    },
    credentialsBox: {
        marginTop: spacing.md,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
    },
    credentialsTitle: {
        marginBottom: spacing.xs,
        fontSize: fontSize.sm,
        fontWeight: '800',
        color: colors.primaryDark,
        textAlign: 'center',
    },
    credentialsText: {
        fontSize: fontSize.sm,
        color: colors.textSecondary,
        textAlign: 'center',
    },
});