import { Stack } from 'expo-router';
import { Colors } from '../constants/theme';
import { AuthProvider } from '../services/auth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.navy },
          headerTintColor: Colors.white,
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Kokan Job Connect' }} />
        <Stack.Screen name="login" options={{ title: 'Sign In' }} />
        <Stack.Screen name="register" options={{ title: 'Create Account' }} />
        <Stack.Screen name="forgot-password" options={{ title: 'Reset Password' }} />
        <Stack.Screen name="job/[id]" options={{ title: 'Job Details' }} />
        <Stack.Screen name="job/apply" options={{ title: 'Apply for Job' }} />
        <Stack.Screen name="applications" options={{ title: 'My Applications' }} />
        <Stack.Screen name="saved" options={{ title: 'Saved Jobs' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="profile" options={{ title: 'My Profile' }} />
        <Stack.Screen name="employer/index" options={{ title: 'Employer Dashboard' }} />
        <Stack.Screen name="employer/post-job" options={{ title: 'Post a Job' }} />
        <Stack.Screen name="employer/applicants" options={{ title: 'Job Applicants' }} />
      </Stack>
    </AuthProvider>
  );
}
