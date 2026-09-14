import "../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { ThemeProvider } from "@/lib/theme-provider";
import { WorkspaceProvider } from "@/lib/workspace-provider";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <WorkspaceProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="oauth/callback" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style="dark" />
      </WorkspaceProvider>
    </ThemeProvider>
  );
}
