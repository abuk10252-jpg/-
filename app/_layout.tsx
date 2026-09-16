import "../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { TelegramTaskSync } from "@/components/telegram-task-sync";
import { TRPCProvider } from "@/components/trpc-provider";
import { ThemeProvider } from "@/lib/theme-provider";
import { WorkspaceProvider } from "@/lib/workspace-provider";

export default function RootLayout() {
  return (
    <TRPCProvider>
      <ThemeProvider>
        <WorkspaceProvider>
          <TelegramTaskSync />
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="telegram" options={{ headerShown: false }} />
            <Stack.Screen name="assistant" options={{ headerShown: false }} />
            <Stack.Screen name="oauth/callback" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="dark" />
        </WorkspaceProvider>
      </ThemeProvider>
    </TRPCProvider>
  );
}
