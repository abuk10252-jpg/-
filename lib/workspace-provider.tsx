import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type TaskSource = "يدوي" | "تيليجرام" | "واتساب" | "ملف";
export type TaskPriority = "عاجل" | "مهم" | "عادي";
export type WorkspaceTask = { id: string; title: string; source: TaskSource; priority: TaskPriority; due: string; done: boolean; createdAt: string; repeat?: "daily" | "weekly" | "none"; imageUri?: string };
export type RemoteTelegramTask = { id: number; title: string; priority: string; due: string; done: boolean; source?: string; createdAt: Date | string };
export type ScheduleItem = { id: string; title: string; time: string; note?: string };
export type WorkspaceFile = { id: string; name: string; size?: number; mimeType?: string | null; addedAt: string; pagesRead?: number; totalPages?: number; subject?: string };
export type StudySession = { id: string; title: string; subject: string; time: string; duration: number; completed: boolean };

type WorkspaceContextValue = {
  hydrated: boolean; tasks: WorkspaceTask[]; schedules: ScheduleItem[]; files: WorkspaceFile[]; studySessions: StudySession[];
  addTask: (task: Omit<WorkspaceTask, "id" | "done" | "createdAt">) => void;
  toggleTask: (id: string) => void;
  mergeTelegramTasks: (remoteTasks: RemoteTelegramTask[]) => void;
  addSchedule: (schedule: Omit<ScheduleItem, "id">) => void;
  addFiles: (files: Omit<WorkspaceFile, "id" | "addedAt">[]) => void;
  updateFileProgress: (id: string, pagesRead: number, totalPages?: number) => void;
  addStudySession: (session: Omit<StudySession, "id" | "completed">) => void;
  toggleStudySession: (id: string) => void;
};

const STORAGE_KEY = "wasel.workspace.v2";
const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<WorkspaceTask[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Pick<WorkspaceContextValue, "tasks" | "schedules" | "files" | "studySessions">>;
        setTasks(parsed.tasks ?? []); setSchedules(parsed.schedules ?? []); setFiles(parsed.files ?? []); setStudySessions(parsed.studySessions ?? []);
      }
      setHydrated(true);
    }).catch(() => setHydrated(true));
  }, []);
  useEffect(() => { if (hydrated) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, schedules, files, studySessions })); }, [files, hydrated, schedules, studySessions, tasks]);

  const value = useMemo<WorkspaceContextValue>(() => ({
    hydrated, tasks, schedules, files, studySessions,
    addTask: (task) => setTasks((current) => [{ ...task, id: makeId(), done: false, createdAt: new Date().toISOString() }, ...current]),
    toggleTask: (id) => setTasks((current) => current.flatMap((task) => { if (task.id !== id) return [task]; if (task.done) return [{ ...task, done: false }]; const next = task.repeat === "daily" ? { ...task, id: makeId(), due: "غداً", done: false, createdAt: new Date().toISOString() } : task.repeat === "weekly" ? { ...task, id: makeId(), due: "الأسبوع القادم", done: false, createdAt: new Date().toISOString() } : null; return [{ ...task, done: true }, ...(next ? [next] : [])]; })),
    mergeTelegramTasks: (remoteTasks) => {
      const mapped = remoteTasks.map<WorkspaceTask>((task) => ({ id: `telegram-${task.id}`, title: task.title, source: task.source === "واتساب" ? "واتساب" : "تيليجرام", priority: task.priority === "عاجل" || task.priority === "مهم" ? task.priority : "عادي", due: task.due, done: task.done, createdAt: task.createdAt instanceof Date ? task.createdAt.toISOString() : task.createdAt }));
      setTasks((current) => [...current.filter((task) => !task.id.startsWith("telegram-")), ...mapped]);
    },
    addSchedule: (schedule) => setSchedules((current) => [...current, { ...schedule, id: makeId() }].sort((a, b) => a.time.localeCompare(b.time))),
    addFiles: (newFiles) => setFiles((current) => [...newFiles.map((file) => ({ ...file, id: makeId(), addedAt: new Date().toISOString(), pagesRead: file.pagesRead ?? 0 })), ...current]),
    updateFileProgress: (id, pagesRead, totalPages) => setFiles((current) => current.map((file) => file.id === id ? { ...file, pagesRead: Math.max(0, pagesRead), totalPages: totalPages ?? file.totalPages } : file)),
    addStudySession: (session) => setStudySessions((current) => [...current, { ...session, id: makeId(), completed: false }]),
    toggleStudySession: (id) => setStudySessions((current) => current.map((session) => session.id === id ? { ...session, completed: !session.completed } : session)),
  }), [files, hydrated, schedules, studySessions, tasks]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() { const context = useContext(WorkspaceContext); if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider"); return context; }
