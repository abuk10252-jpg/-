import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { TaskPriority, TaskSource, useWorkspace, WorkspaceTask } from "@/lib/workspace-provider";

const sources: TaskSource[] = ["يدوي", "تيليجرام", "واتساب", "ملف"];
const priorities: TaskPriority[] = ["عاجل", "مهم", "عادي"];

export default function TasksScreen() {
  const { tasks, addTask, toggleTask } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [source, setSource] = useState<TaskSource>("يدوي");
  const [priority, setPriority] = useState<TaskPriority>("مهم");

  const submit = () => {
    if (!title.trim()) return;
    addTask({ title: title.trim(), due: due.trim(), source, priority });
    setTitle("");
    setDue("");
    setSource("يدوي");
    setPriority("مهم");
    setModalOpen(false);
  };

  const renderTask = ({ item }: { item: WorkspaceTask }) => (
    <Pressable onPress={() => toggleTask(item.id)} style={({ pressed }) => [styles.taskCard, item.done && styles.taskDone, pressed && styles.pressed]}>
      <View style={[styles.checkbox, item.done && styles.checkboxChecked]}>{item.done && <MaterialIcons name="check" size={17} color="#FFFFFF" />}</View>
      <View style={styles.taskCopy}>
        <View style={styles.taskTitleRow}><Text style={[styles.taskTitle, item.done && styles.taskTitleDone]}>{item.title}</Text><View style={[styles.sourceBadge, item.source === "تيليجرام" && styles.telegramBadge, item.source === "واتساب" && styles.whatsappBadge]}><Text style={styles.sourceText}>{item.source}</Text></View></View>
        <Text style={styles.taskMeta}>{item.due || "بدون موعد"} · أولوية {item.priority}</Text>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer className="flex-1" containerClassName="bg-background">
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<><View style={styles.header}><Text style={styles.kicker}>إدارة العمل</Text><Text style={styles.title}>مهامي</Text><Text style={styles.subtitle}>اضغط على المهمة لإنجازها أو إعادتها للقائمة.</Text></View><Pressable onPress={() => setModalOpen(true)} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}><MaterialIcons name="add" size={21} color="#FFFFFF" /><Text style={styles.addButtonText}>مهمة جديدة</Text></Pressable><Text style={styles.count}>{tasks.length ? `${tasks.filter((item) => !item.done).length} بانتظارك` : "لا توجد مهام بعد"}</Text></>}
        ListEmptyComponent={<View style={styles.empty}><MaterialIcons name="task-alt" size={36} color="#77A99A" /><Text style={styles.emptyTitle}>مساحتك مرتبة</Text><Text style={styles.emptyCopy}>أضف مهمة يدوية أو حوّل رسالة وملف إلى عمل واضح.</Text></View>}
        ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
      />

      <Modal animationType="slide" transparent visible={modalOpen} onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}><View style={styles.modalSheet}>
          <View style={styles.modalHandle} /><Text style={styles.modalTitle}>أضف مهمة</Text>
          <TextInput value={title} onChangeText={setTitle} placeholder="شنو المطلوب؟" placeholderTextColor="#93A19D" style={styles.input} textAlign="right" returnKeyType="done" onSubmitEditing={submit} />
          <TextInput value={due} onChangeText={setDue} placeholder="الموعد، مثلاً: اليوم 4:00 م" placeholderTextColor="#93A19D" style={styles.input} textAlign="right" />
          <Text style={styles.fieldLabel}>المصدر</Text><View style={styles.choiceRow}>{sources.map((item) => <Pressable key={item} onPress={() => setSource(item)} style={[styles.choice, source === item && styles.choiceActive]}><Text style={[styles.choiceText, source === item && styles.choiceTextActive]}>{item}</Text></Pressable>)}</View>
          <Text style={styles.fieldLabel}>الأولوية</Text><View style={styles.choiceRow}>{priorities.map((item) => <Pressable key={item} onPress={() => setPriority(item)} style={[styles.choice, priority === item && styles.choiceActive]}><Text style={[styles.choiceText, priority === item && styles.choiceTextActive]}>{item}</Text></Pressable>)}</View>
          <View style={styles.modalActions}><Pressable onPress={() => setModalOpen(false)} style={styles.cancelButton}><Text style={styles.cancelText}>إلغاء</Text></Pressable><Pressable onPress={submit} style={({ pressed }) => [styles.saveButton, !title.trim() && styles.saveDisabled, pressed && styles.pressed]}><Text style={styles.saveText}>حفظ المهمة</Text></Pressable></View>
        </View></View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: 20, paddingBottom: 30 },
  header: { alignItems: "flex-end", marginTop: 2 },
  kicker: { color: "#206A5D", fontSize: 12, fontWeight: "800" },
  title: { color: "#1E2D2A", fontSize: 29, fontWeight: "800", marginTop: 4 },
  subtitle: { color: "#70817B", fontSize: 14, marginTop: 7, textAlign: "right" },
  addButton: { marginTop: 20, backgroundColor: "#206A5D", borderRadius: 16, paddingVertical: 15, alignItems: "center", justifyContent: "center", flexDirection: "row-reverse", gap: 7 },
  addButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  count: { color: "#657773", fontSize: 13, fontWeight: "700", textAlign: "right", marginTop: 22, marginBottom: 10 },
  taskCard: { minHeight: 75, backgroundColor: "#FFFFFF", borderColor: "#E4EAE6", borderWidth: 1, borderRadius: 17, padding: 14, flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  taskDone: { backgroundColor: "#F3F7F5", borderColor: "#DCEAE4" },
  checkbox: { width: 25, height: 25, borderRadius: 9, borderWidth: 2, borderColor: "#B9C8C2", alignItems: "center", justifyContent: "center" },
  checkboxChecked: { backgroundColor: "#2A9D72", borderColor: "#2A9D72" },
  taskCopy: { flex: 1, alignItems: "flex-end" },
  taskTitleRow: { flexDirection: "row-reverse", alignItems: "center", gap: 7, maxWidth: "100%" },
  taskTitle: { color: "#243430", fontSize: 15, fontWeight: "800", textAlign: "right", flexShrink: 1 },
  taskTitleDone: { color: "#83928D", textDecorationLine: "line-through" },
  taskMeta: { color: "#7D8D88", fontSize: 12, marginTop: 6, textAlign: "right" },
  sourceBadge: { backgroundColor: "#EEF2F0", paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  telegramBadge: { backgroundColor: "#E4F3FA" },
  whatsappBadge: { backgroundColor: "#E4F6EB" },
  sourceText: { color: "#4C655E", fontSize: 10, fontWeight: "800" },
  empty: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E4EAE6", padding: 28, alignItems: "center" },
  emptyTitle: { color: "#314A43", fontSize: 17, fontWeight: "800", marginTop: 10 },
  emptyCopy: { color: "#71827C", fontSize: 13, lineHeight: 20, marginTop: 6, textAlign: "center" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(12, 30, 25, 0.35)", justifyContent: "flex-end" },
  modalSheet: { backgroundColor: "#FFFFFF", padding: 20, paddingBottom: 30, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  modalHandle: { alignSelf: "center", width: 42, height: 4, borderRadius: 2, backgroundColor: "#D6DEDA", marginBottom: 18 },
  modalTitle: { color: "#1E2D2A", fontSize: 22, fontWeight: "800", textAlign: "right", marginBottom: 16 },
  input: { height: 51, borderWidth: 1, borderColor: "#DFE7E3", borderRadius: 13, color: "#243430", fontSize: 14, paddingHorizontal: 14, marginBottom: 10, writingDirection: "rtl" },
  fieldLabel: { color: "#526761", fontSize: 13, fontWeight: "800", textAlign: "right", marginTop: 7, marginBottom: 8 },
  choiceRow: { flexDirection: "row-reverse", gap: 7, flexWrap: "wrap" },
  choice: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: "#DEE6E2", backgroundColor: "#FBFCFB" },
  choiceActive: { backgroundColor: "#E7F3EE", borderColor: "#206A5D" },
  choiceText: { color: "#688079", fontSize: 12, fontWeight: "700" },
  choiceTextActive: { color: "#206A5D" },
  modalActions: { flexDirection: "row-reverse", gap: 10, marginTop: 22 },
  cancelButton: { flex: 1, borderRadius: 13, paddingVertical: 14, alignItems: "center", backgroundColor: "#EEF2F0" },
  cancelText: { color: "#476057", fontWeight: "800", fontSize: 14 },
  saveButton: { flex: 1.4, borderRadius: 13, paddingVertical: 14, alignItems: "center", backgroundColor: "#206A5D" },
  saveDisabled: { opacity: 0.5 },
  saveText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
});
