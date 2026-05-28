import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { setUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../services/api';
import { login as loginService } from '../services/authService';
import {
    AuthContextData,
    AuthUser,
    LoginCredentials,
    LoginResponse,
} from '../types/auth';

type AuthProviderProps = {
    children: ReactNode;
};

const USER_STORAGE_KEY = '@MiniStock:user';

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

function getUserFromLoginResponse(response: LoginResponse): AuthUser {
    return {
        id: response.id,
        username: response.username,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        image: response.image,
    };
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const clearSession = useCallback(async () => {
        await Promise.all([
            AsyncStorage.removeItem(TOKEN_STORAGE_KEY),
            AsyncStorage.removeItem(USER_STORAGE_KEY),
        ]);

        setUser(null);
        setToken(null);
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            setUser(null);
            setToken(null);
        });

        return () => {
            setUnauthorizedHandler(null);
        };
    }, []);

    useEffect(() => {
        async function loadStoredSession() {
            try {
                const [storedToken, storedUser] = await Promise.all([
                    AsyncStorage.getItem(TOKEN_STORAGE_KEY),
                    AsyncStorage.getItem(USER_STORAGE_KEY),
                ]);

                if (storedToken && storedUser) {
                    setToken(storedToken);
                    setUser(JSON.parse(storedUser));
                }
            } catch {
                await clearSession();
            } finally {
                setIsLoading(false);
            }
        }

        loadStoredSession();
    }, [clearSession]);

    async function signIn(credentials: LoginCredentials) {
        try {
            setIsLoading(true);

            const response = await loginService(credentials);
            const authenticatedUser = getUserFromLoginResponse(response);

            await AsyncStorage.setItem(TOKEN_STORAGE_KEY, response.accessToken);
            await AsyncStorage.setItem(
                USER_STORAGE_KEY,
                JSON.stringify(authenticatedUser)
            );

            setToken(response.accessToken);
            setUser(authenticatedUser);
        } catch (error) {
            throw error;
        } finally {
            setIsLoading(false);
        }
    }

    async function signOut() {
        try {
            setIsLoading(true);
            await clearSession();
        } finally {
            setIsLoading(false);
        }
    }

    const value = useMemo(
        () => ({
            user,
            token,
            isLoading,
            isAuthenticated: Boolean(token),
            signIn,
            signOut,
        }),
        [user, token, isLoading]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}