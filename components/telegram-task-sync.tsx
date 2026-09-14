import { useEffect } from "react";

import { useAuth } from "@/hooks/use-auth";
import { useWorkspace } from "@/lib/workspace-provider";
import { trpc } from "@/lib/trpc";

export function TelegramTaskSync() {
  const { isAuthenticated } = useAuth();
  const { mergeTelegramTasks } = useWorkspace();
  const query = trpc.telegramTasks.list.useQuery(undefined, {
    enabled: isAuthenticated,
    refetchInterval: isAuthenticated ? 15_000 : false,
  });

  useEffect(() => {
    if (query.data) mergeTelegramTasks(query.data);
  }, [mergeTelegramTasks, query.data]);

  return null;
}
