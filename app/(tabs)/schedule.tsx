import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ScheduleItem, useWorkspace } from "@/lib/workspace-provider";

export default function ScheduleScreen() {
  const { schedules, addSchedule } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");

  const submit = () => {
    if (!title.trim() || !time.trim()) return;
    addSchedule({ title: title.trim(), time: time.trim(), note: note.trim() });
    setTitle(""); setTime(""); setNote(""); setModalOpen(false);
  };

  const renderItem = ({ item }: { item: ScheduleItem }) => (
    <View style={styles.eventCard}>
      <View style={styles.eventTime}><Text style={styles.eventTimeText}>{item.time}</Text></View>
      <View style={styles.eventLine} /><View style={styles.eventDot} />
      <View style={styles.eventContent}><Text style={styles.eventTitle}>{item.title}</Text>{item.note ? <Text style={styles.eventNote}>{item.note}</Text> : null}</View>
    </View>
  );

  return (
    <ScreenContainer className="flex-1" containerClassName="bg-background">
      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<><View style={styles.header}><Text style={styles.kicker}>خطتك اليومية</Text><Text style={styles.title}>جدول العمل</Text><Text style={styles.subtitle}>ضع الاجتماعات وفترات التركيز في تسلسل واضح.</Text></View><View style={styles.dayPill}><MaterialIcons name="today" size={17} color="#206A5D" /><Text style={styles.dayPillText}>اليوم · جدولك الشخصي</Text></View><Pressable onPress={() => setModalOpen(true)} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}><MaterialIcons name="add" size={21} color="#FFFFFF" /><Text style={styles.addText}>موعد جديد</Text></Pressable><Text style={styles.timelineLabel}>التسلسل الزمني</Text></>}
        ListEmptyComponent={<View style={styles.empty}><View style={styles.emptyIcon}><MaterialIcons name="event-available" size={31} color="#206A5D" /></View><Text style={styles.emptyTitle}>خلّ يومك يتنفس</Text><Text style={styles.emptyCopy}>أضف أول موعد، اجتماع، أو جلسة تركيز حتى يظهر هنا.</Text></View>}
      />

      <Modal animationType="slide" transparent visible={modalOpen} onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}><View style={styles.modalSheet}><View style={styles.modalHandle} /><Text style={styles.modalTitle}>أضف إلى الجدول</Text>
          <TextInput value={title} onChangeText={setTitle} placeholder="عنوان الموعد" placeholderTextColor="#93A19D" style={styles.input} textAlign="right" returnKeyType="next" />
          <TextInput value={time} onChangeText={setTime} placeholder="الوقت، مثلاً: 09:30 ص" placeholderTextColor="#93A19D" style={styles.input} textAlign="right" returnKeyType="next" />
          <TextInput value={note} onChangeText={setNote} placeholder="ملاحظة اختيارية" placeholderTextColor="#93A19D" style={styles.input} textAlign="right" returnKeyType="done" onSubmitEditing={submit} />
          <View style={styles.actions}><Pressable onPress={() => setModalOpen(false)} style={styles.cancel}><Text style={styles.cancelText}>إلغاء</Text></Pressable><Pressable onPress={submit} style={({ pressed }) => [styles.save, (!title.trim() || !time.trim()) && styles.saveDisabled, pressed && styles.pressed]}><Text style={styles.saveText}>حفظ الموعد</Text></Pressable></View>
        </View></View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: 20, paddingBottom: 30 },
  header: { alignItems: "flex-end" },
  kicker: { color: "#206A5D", fontSize: 12, fontWeight: "800" },
  title: { color: "#1E2D2A", fontSize: 29, fontWeight: "800", marginTop: 4 },
  subtitle: { color: "#70817B", fontSize: 14, marginTop: 7, textAlign: "right" },
  dayPill: { alignSelf: "flex-end", flexDirection: "row-reverse", alignItems: "center", gap: 7, backgroundColor: "#E9F4EF", borderRadius: 11, paddingHorizontal: 11, paddingVertical: 8, marginTop: 17 },
  dayPillText: { color: "#206A5D", fontSize: 12, fontWeight: "800" },
  addButton: { backgroundColor: "#206A5D", borderRadius: 16, paddingVertical: 15, alignItems: "center", justifyContent: "center", flexDirection: "row-reverse", gap: 7, marginTop: 17 },
  addText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  timelineLabel: { color: "#657773", fontSize: 13, fontWeight: "800", textAlign: "right", marginTop: 23, marginBottom: 8 },
  eventCard: { flexDirection: "row-reverse", minHeight: 82, alignItems: "stretch" },
  eventTime: { width: 60, alignItems: "flex-end", paddingTop: 14 },
  eventTimeText: { color: "#27443B", fontSize: 13, fontWeight: "800", textAlign: "right" },
  eventLine: { width: 2, backgroundColor: "#D5E6E0", marginHorizontal: 14, marginVertical: 0 },
  eventDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#2A9D72", position: "absolute", right: 68, top: 17, borderColor: "#E5F5EE", borderWidth: 3 },
  eventContent: { flex: 1, backgroundColor: "#FFFFFF", borderColor: "#E4EAE6", borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 10, alignItems: "flex-end" },
  eventTitle: { color: "#263630", fontSize: 15, fontWeight: "800", textAlign: "right" },
  eventNote: { color: "#70817B", fontSize: 12, marginTop: 5, textAlign: "right" },
  empty: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E4EAE6", padding: 28, alignItems: "center" },
  emptyIcon: { width: 57, height: 57, borderRadius: 19, backgroundColor: "#E9F4EF", alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: "#314A43", fontSize: 17, fontWeight: "800", marginTop: 12 },
  emptyCopy: { color: "#71827C", fontSize: 13, lineHeight: 20, marginTop: 6, textAlign: "center" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(12, 30, 25, 0.35)", justifyContent: "flex-end" },
  modalSheet: { backgroundColor: "#FFFFFF", padding: 20, paddingBottom: 30, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  modalHandle: { alignSelf: "center", width: 42, height: 4, borderRadius: 2, backgroundColor: "#D6DEDA", marginBottom: 18 },
  modalTitle: { color: "#1E2D2A", fontSize: 22, fontWeight: "800", textAlign: "right", marginBottom: 16 },
  input: { height: 51, borderWidth: 1, borderColor: "#DFE7E3", borderRadius: 13, color: "#243430", fontSize: 14, paddingHorizontal: 14, marginBottom: 10, writingDirection: "rtl" },
  actions: { flexDirection: "row-reverse", gap: 10, marginTop: 12 },
  cancel: { flex: 1, borderRadius: 13, paddingVertical: 14, alignItems: "center", backgroundColor: "#EEF2F0" },
  cancelText: { color: "#476057", fontWeight: "800", fontSize: 14 },
  save: { flex: 1.4, borderRadius: 13, paddingVertical: 14, alignItems: "center", backgroundColor: "#206A5D" },
  saveDisabled: { opacity: 0.5 },
  saveText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
});
