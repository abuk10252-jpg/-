import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useWorkspace } from "@/lib/workspace-provider";

function StatCard({ label, value, icon, tone }: { label: string; value: string | number; icon: keyof typeof MaterialIcons.glyphMap; tone: "green" | "amber" | "slate" }) {
  const tones = {
    green: { backgroundColor: "#E8F5EF", color: "#206A5D" },
    amber: { backgroundColor: "#FFF3DE", color: "#B96D14" },
    slate: { backgroundColor: "#EDF1F0", color: "#596965" },
  };
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: tones[tone].backgroundColor }]}>
        <MaterialIcons name={icon} size={19} color={tones[tone].color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { hydrated, tasks, schedules, files } = useWorkspace();
  const openTasks = tasks.filter((task) => !task.done);
  const completed = tasks.filter((task) => task.done).length;
  const urgent = openTasks.filter((task) => task.priority === "عاجل").length;
  const nextTask = useMemo(() => openTasks[0], [openTasks]);
  const nextSchedule = schedules[0];
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <ScreenContainer className="flex-1" containerClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>معين — مساعدك الدراسي</Text>
            <Text style={styles.title}>شنو عليك اليوم؟</Text>
            <Text style={styles.subtitle}>رتّب يومك من مكان واحد.</Text>
          </View>
          <View style={styles.avatar}><Text style={styles.avatarText}>م</Text></View>
        </View>

        <View style={styles.statusBanner}>
          <View style={styles.statusTopline}>
            <View>
              <Text style={styles.statusTitle}>{hydrated ? `باقي ${openTasks.length} مهام` : "جارٍ تجهيز مساحتك"}</Text>
              <Text style={styles.statusCopy}>{tasks.length ? `${completed} من ${tasks.length} مكتملة` : "أضف أول مهمة حتى تبدأ الخطة"}</Text>
            </View>
            <Text style={styles.percent}>{percent}%</Text>
          </View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${percent}%` }]} /></View>
          <Pressable onPress={() => router.push("/tasks")} style={({ pressed }) => [styles.bannerButton, pressed && styles.pressed]}>
            <Text style={styles.bannerButtonText}>افتح قائمة المهام</Text>
            <MaterialIcons name="arrow-back" size={17} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="مهام مفتوحة" value={openTasks.length} icon="check-circle-outline" tone="green" />
          <StatCard label="عاجلة" value={urgent} icon="priority-high" tone="amber" />
          <StatCard label="ملفات" value={files.length} icon="attach-file" tone="slate" />
        </View>

        <Text style={styles.sectionTitle}>التركيز الآن</Text>
        {nextTask ? (
          <Pressable onPress={() => router.push("/tasks")} style={({ pressed }) => [styles.focusCard, pressed && styles.pressed]}>
            <View style={styles.focusIcon}><MaterialIcons name="checklist" size={22} color="#206A5D" /></View>
            <View style={styles.focusText}>
              <View style={styles.focusTitleLine}>
                <Text style={styles.focusTitle} numberOfLines={1}>{nextTask.title}</Text>
                <View style={[styles.priorityPill, nextTask.priority === "عاجل" ? styles.priorityUrgent : styles.priorityNormal]}><Text style={styles.priorityText}>{nextTask.priority}</Text></View>
              </View>
              <Text style={styles.focusMeta}>{nextTask.due || "بدون موعد"} · من {nextTask.source}</Text>
            </View>
            <MaterialIcons name="chevron-left" size={22} color="#8A9894" />
          </Pressable>
        ) : (
          <Pressable onPress={() => router.push("/tasks")} style={({ pressed }) => [styles.emptyCard, pressed && styles.pressed]}>
            <MaterialIcons name="add-task" size={24} color="#206A5D" />
            <View style={styles.focusText}><Text style={styles.focusTitle}>يومك خفيف</Text><Text style={styles.focusMeta}>أضف مهمة من رسالة أو من عندك.</Text></View>
            <MaterialIcons name="chevron-left" size={22} color="#8A9894" />
          </Pressable>
        )}

        <Text style={styles.sectionTitle}>الموعد القادم</Text>
        <Pressable onPress={() => router.push("/schedule")} style={({ pressed }) => [styles.scheduleCard, pressed && styles.pressed]}>
          <View style={styles.timeBlock}><Text style={styles.timeText}>{nextSchedule?.time ?? "—"}</Text></View>
          <View style={styles.focusText}><Text style={styles.focusTitle}>{nextSchedule?.title ?? "لا توجد مواعيد مجدولة"}</Text><Text style={styles.focusMeta}>{nextSchedule?.note ?? "أضف وقت العمل أو الاجتماع القادم."}</Text></View>
          <MaterialIcons name="chevron-left" size={22} color="#8A9894" />
        </Pressable>

        <View style={styles.quickRow}>
          <Pressable onPress={() => router.push("/inbox")} style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}>
            <MaterialIcons name="upload-file" size={22} color="#206A5D" /><Text style={styles.quickText}>أضف ملف</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/settings")} style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}>
            <MaterialIcons name="link" size={22} color="#206A5D" /><Text style={styles.quickText}>اربط حساب</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 30 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  eyebrow: { color: "#206A5D", fontSize: 12, fontWeight: "800", letterSpacing: 0.6, textAlign: "right" },
  title: { color: "#1E2D2A", fontSize: 28, fontWeight: "800", marginTop: 5, textAlign: "right" },
  subtitle: { color: "#70817B", fontSize: 14, marginTop: 4, textAlign: "right" },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#206A5D", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  statusBanner: { backgroundColor: "#206A5D", borderRadius: 24, padding: 19, shadowColor: "#173E36", shadowOpacity: 0.12, shadowRadius: 16, elevation: 2 },
  statusTopline: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-start" },
  statusTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "800", textAlign: "right" },
  statusCopy: { color: "#CDE9E1", fontSize: 13, marginTop: 5, textAlign: "right" },
  percent: { color: "#DDF4ED", fontSize: 17, fontWeight: "800" },
  progressTrack: { height: 7, borderRadius: 5, backgroundColor: "#4B8D7F", marginTop: 18, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: "#D4F1E7", borderRadius: 5, minWidth: 3 },
  bannerButton: { alignSelf: "flex-end", flexDirection: "row", gap: 7, alignItems: "center", marginTop: 17, backgroundColor: "#F8F7F3", borderRadius: 13, paddingHorizontal: 13, paddingVertical: 10 },
  bannerButtonText: { color: "#1C4F45", fontSize: 13, fontWeight: "800" },
  statsRow: { flexDirection: "row-reverse", gap: 10, marginTop: 16 },
  statCard: { flex: 1, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5EAE7", borderRadius: 17, padding: 12, alignItems: "flex-end" },
  statIcon: { height: 32, width: 32, borderRadius: 10, alignItems: "center", justifyContent: "center", alignSelf: "flex-end" },
  statValue: { color: "#1E2D2A", fontSize: 22, fontWeight: "800", marginTop: 10 },
  statLabel: { color: "#70817B", fontSize: 11, fontWeight: "700", marginTop: 2, textAlign: "right" },
  sectionTitle: { color: "#1E2D2A", fontSize: 17, fontWeight: "800", textAlign: "right", marginTop: 25, marginBottom: 10 },
  focusCard: { minHeight: 82, flexDirection: "row-reverse", alignItems: "center", gap: 12, borderRadius: 18, padding: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5EAE7" },
  emptyCard: { minHeight: 82, flexDirection: "row-reverse", alignItems: "center", gap: 12, borderRadius: 18, padding: 14, backgroundColor: "#F0F8F4", borderWidth: 1, borderColor: "#CFE8DF" },
  focusIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#E8F5EF", alignItems: "center", justifyContent: "center" },
  focusText: { flex: 1, minWidth: 0 },
  focusTitleLine: { flexDirection: "row-reverse", alignItems: "center", gap: 7 },
  focusTitle: { color: "#23332F", fontSize: 15, fontWeight: "800", textAlign: "right", flexShrink: 1 },
  focusMeta: { color: "#70817B", fontSize: 12, marginTop: 5, textAlign: "right" },
  priorityPill: { borderRadius: 7, paddingHorizontal: 7, paddingVertical: 3 },
  priorityUrgent: { backgroundColor: "#FDE8E7" },
  priorityNormal: { backgroundColor: "#FFF3DF" },
  priorityText: { color: "#A65838", fontSize: 10, fontWeight: "800" },
  scheduleCard: { minHeight: 76, flexDirection: "row-reverse", alignItems: "center", gap: 12, borderRadius: 18, padding: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5EAE7" },
  timeBlock: { minWidth: 54, alignItems: "center", justifyContent: "center", paddingVertical: 10, paddingHorizontal: 7, borderRadius: 12, backgroundColor: "#EDF5F1" },
  timeText: { color: "#206A5D", fontSize: 14, fontWeight: "800" },
  quickRow: { flexDirection: "row-reverse", gap: 10, marginTop: 18 },
  quickCard: { flex: 1, minHeight: 78, borderRadius: 18, alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5EAE7" },
  quickText: { color: "#34534B", fontSize: 13, fontWeight: "800" },
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
});
