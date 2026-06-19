// app/(auth)/_layout.tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        // Hiding headers globally across auth screens since our custom UI handle backs manually
        headerShown: false,
        contentStyle: { backgroundColor: '#f9fafb' }, // Matches tailwind bg-gray-50 tint
      }}
    >
      {/* Route designation matching your filename: register.tsx */}
      <Stack.Screen 
        name="register" 
        options={{
          title: 'Register',
        }} 
      />
      
      {/* You can declare a 'login' screen mapping segment here later */}
    </Stack>
  );
}