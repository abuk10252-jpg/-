import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type TaskSource = "يدوي" | "تيليجرام" | "واتساب" | "ملف";
export type TaskPriority = "عاجل" | "مهم" | "عادي";

export type WorkspaceTask = {
  id: string;
  title: string;
  source: TaskSource;
  priority: TaskPriority;
  due: string;
  done: boolean;
  createdAt: string;
};

export type RemoteTelegramTask = {
  id: number;
  title: string;
  priority: string;
  due: string;
  done: boolean;
  createdAt: Date | string;
};

export type ScheduleItem = { id: string; title: string; time: string; note?: string };
export type WorkspaceFile = { id: string; name: string; size?: number; mimeType?: string | null; addedAt: string };

type WorkspaceContextValue = {
  hydrated: boolean;
  tasks: WorkspaceTask[];
  schedules: ScheduleItem[];
  files: WorkspaceFile[];
  addTask: (task: Omit<WorkspaceTask, "id" | "done" | "createdAt">) => void;
  toggleTask: (id: string) => void;
  mergeTelegramTasks: (remoteTasks: RemoteTelegramTask[]) => void;
  addSchedule: (schedule: Omit<ScheduleItem, "id">) => void;
  addFiles: (files: Omit<WorkspaceFile, "id" | "addedAt">[]) => void;
};

const STORAGE_KEY = "wasel.workspace.v1";
const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<WorkspaceTask[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const restore = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Pick<WorkspaceContextValue, "tasks" | "schedules" | "files">;
          setTasks(parsed.tasks ?? []);
          setSchedules(parsed.schedules ?? []);
          setFiles(parsed.files ?? []);
        }
      } finally {
        setHydrated(true);
      }
    };
    restore();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, schedules, files }));
  }, [files, hydrated, schedules, tasks]);

  const value = useMemo<WorkspaceContextValue>(() => ({
    hydrated,
    tasks,
    schedules,
    files,
    addTask: (task) => setTasks((current) => [{ ...task, id: makeId(), done: false, createdAt: new Date().toISOString() }, ...current]),
    toggleTask: (id) => setTasks((current) => current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))),
    mergeTelegramTasks: (remoteTasks) => {
      const mapped: WorkspaceTask[] = remoteTasks.map((task) => ({
        id: `telegram-${task.id}`,
        title: task.title,
        source: "تيليجرام",
        priority: task.priority === "عاجل" || task.priority === "مهم" ? task.priority : "عادي",
        due: task.due,
        done: task.done,
        createdAt: task.createdAt instanceof Date ? task.createdAt.toISOString() : task.createdAt,
      }));
      setTasks((current) => [...current.filter((task) => !task.id.startsWith("telegram-")), ...mapped]);
    },
    addSchedule: (schedule) => setSchedules((current) => [...current, { ...schedule, id: makeId() }].sort((a, b) => a.time.localeCompare(b.time))),
    addFiles: (newFiles) => setFiles((current) => [...newFiles.map((file) => ({ ...file, id: makeId(), addedAt: new Date().toISOString() })), ...current]),
  }), [files, hydrated, schedules, tasks]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}
