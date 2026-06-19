// app/_layout.tsx
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, createContext, useContext } from 'react';

// Create a simple context to share login state with our hooks/viewmodels
const AuthContext = createContext({
  isLoggedIn: false,
  login: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const unstable_settings = {
  anchor: '(auth)',
};

export default function RootLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  const login = () => setIsLoggedIn(true);

  useEffect(() => {
    if (segments.length === 0) return;

    const currentSegment = segments[0] as string | undefined;
    const inAuthGroup = currentSegment === '(auth)';

    const timeoutId = setTimeout(() => {
      if (!isLoggedIn && !inAuthGroup) {
        // Not logged in -> Force them to stay/go to Auth stack
        router.replace('/(auth)/register');
      } else if (isLoggedIn && inAuthGroup) {
        // Successfully logged in -> Move them cleanly to tabs dashboard
        router.replace('/(tabs)');
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [isLoggedIn, segments]);

  return (
    <AuthContext.Provider value={{ isLoggedIn, login }}>
      <ThemeProvider value={DefaultTheme}>
        <Stack>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AuthContext.Provider>
  );
}