import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import LoginScreen from './login';
import { theme } from '../src/theme';

function RootLayoutInner() {
  const { user, loading } = useAuth();

  if (!loading && !user) {
    return <LoginScreen />;
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.primary,
          headerTitleStyle: { fontFamily: theme.font.serif },
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="prayer/session"
          options={{ title: 'Prayer Session', presentation: 'modal' }}
        />
        <Stack.Screen
          name="lessons/course/[courseId]"
          options={{ title: 'Course' }}
        />
        <Stack.Screen
          name="lessons/course/[courseId]/lesson/[lessonId]"
          options={{ title: 'Lesson' }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutInner />
    </AuthProvider>
  );
}
