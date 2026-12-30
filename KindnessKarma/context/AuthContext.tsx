import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

const SESSION_STORAGE_KEY = '@kindnesskarma:session';
const USERS_STORAGE_KEY = '@kindnesskarma:users';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

interface StoredUser extends AuthUser {
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  updateProfile: (payload: { name: string; avatarUrl?: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const rawSession = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        if (rawSession && isMounted) {
          const parsed: AuthUser = JSON.parse(rawSession);
          setUser(parsed);
        }
      } catch {
        // Ignore corrupted session data and fall back to signed-out state
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const readUsers = async (): Promise<StoredUser[]> => {
    const rawUsers = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (!rawUsers) return [];
    return JSON.parse(rawUsers) as StoredUser[];
  };

  const login = async ({ email, password }: LoginPayload) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = await readUsers();
    const matched = users.find(
      (item) => item.email.toLowerCase() === normalizedEmail
    );

    if (!matched || matched.password !== password) {
      throw new Error('Invalid email or password.');
    }

    const sessionUser: AuthUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      ...(matched.avatarUrl ? { avatarUrl: matched.avatarUrl } : {}),
    };

    await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const register = async ({ name, email, password }: RegisterPayload) => {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    const users = await readUsers();

    const exists = users.some(
      (item) => item.email.toLowerCase() === normalizedEmail
    );
    if (exists) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: StoredUser = {
      id: `${Date.now()}`,
      name: trimmedName,
      email: normalizedEmail,
      password,
    };

    const updatedUsers = [...users, newUser];
    await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));

    const sessionUser: AuthUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    };

    await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const updateProfile = async ({
    name,
    avatarUrl,
  }: {
    name: string;
    avatarUrl?: string;
  }) => {
    if (!user) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      throw new Error('Username cannot be empty.');
    }
    const trimmedAvatar = avatarUrl?.trim();

    const updatedUser: AuthUser = {
      ...user,
      name: trimmedName,
      avatarUrl: trimmedAvatar || undefined,
    };

    const users = await readUsers();
    const updatedUsers = users.map((item) =>
      item.id === user.id
        ? { ...item, name: trimmedName, avatarUrl: trimmedAvatar || undefined }
        : item
    );

    await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    await AsyncStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(updatedUser)
    );
    setUser(updatedUser);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
