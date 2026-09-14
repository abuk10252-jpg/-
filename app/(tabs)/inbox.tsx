import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as DocumentPicker from "expo-document-picker";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useWorkspace, WorkspaceFile } from "@/lib/workspace-provider";

const formatSize = (size?: number) => {
  if (!size) return "ملف مضاف";
  return size > 1_000_000 ? `${(size / 1_000_000).toFixed(1)} م.ب` : `${Math.max(1, Math.round(size / 1_000))} ك.ب`;
};

export default function InboxScreen() {
  const { files, addFiles } = useWorkspace();

  const pickFiles = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ multiple: true, type: "*/*", copyToCacheDirectory: true });
      if (!result.canceled) {
        addFiles(result.assets.map((asset) => ({ name: asset.name, size: asset.size, mimeType: asset.mimeType })));
      }
    } catch {
      Alert.alert("تعذر فتح الملفات", "حاول مرة أخرى وتأكد من منح التطبيق الإذن المطلوب.");
    }
  };

  const renderFile = ({ item }: { item: WorkspaceFile }) => (
    <View style={styles.fileCard}>
      <View style={styles.fileIcon}><MaterialIcons name="insert-drive-file" size={23} color="#206A5D" /></View>
      <View style={styles.fileCopy}><Text numberOfLines={1} style={styles.fileName}>{item.name}</Text><Text style={styles.fileMeta}>{formatSize(item.size)} · جاهز للربط بمهمة</Text></View>
    </View>
  );

  return (
    <ScreenContainer className="flex-1" containerClassName="bg-background">
      <FlatList
        data={files}
        keyExtractor={(item) => item.id}
        renderItem={renderFile}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<><View style={styles.header}><Text style={styles.kicker}>تجميع المصادر</Text><Text style={styles.title}>الوارد والملفات</Text><Text style={styles.subtitle}>ضع ملفاتك هنا، وحوّل ما يصلك إلى مهام واضحة.</Text></View><Pressable onPress={pickFiles} style={({ pressed }) => [styles.uploadButton, pressed && styles.pressed]}><View style={styles.uploadIcon}><MaterialIcons name="upload-file" size={25} color="#FFFFFF" /></View><View style={styles.uploadCopy}><Text style={styles.uploadTitle}>إضافة ملفات من الجهاز</Text><Text style={styles.uploadSub}>PDF، صور، مستندات، أو أي ملف تحتاجه</Text></View><MaterialIcons name="chevron-left" size={23} color="#D3ECE4" /></Pressable><View style={styles.sourceHeader}><Text style={styles.sectionTitle}>قنوات الإدخال</Text><Text style={styles.sectionCaption}>ربط القنوات من الإعدادات</Text></View><View style={styles.sourceRow}><View style={[styles.sourceIcon, { backgroundColor: "#E3F4FA" }]}><MaterialIcons name="send" size={19} color="#229ED9" /></View><View style={styles.sourceCopy}><Text style={styles.sourceTitle}>تيليجرام</Text><Text style={styles.sourceDesc}>حوّل الرسائل إلى مهام بعد تفعيل الربط</Text></View><View style={styles.waitBadge}><Text style={styles.waitText}>بانتظار الربط</Text></View></View><View style={styles.sourceRow}><View style={[styles.sourceIcon, { backgroundColor: "#E4F6EB" }]}><MaterialIcons name="chat" size={19} color="#25D366" /></View><View style={styles.sourceCopy}><Text style={styles.sourceTitle}>واتساب للأعمال</Text><Text style={styles.sourceDesc}>اجمع الطلبات والتذكيرات من المحادثات</Text></View><View style={styles.waitBadge}><Text style={styles.waitText}>بانتظار الربط</Text></View></View><Text style={styles.filesLabel}>الملفات المضافة</Text></>}
        ListEmptyComponent={<View style={styles.empty}><MaterialIcons name="folder-open" size={35} color="#75A899" /><Text style={styles.emptyTitle}>ما أضفت ملفات بعد</Text><Text style={styles.emptyCopy}>اضغط «إضافة ملفات من الجهاز» لتجميع المستندات المهمة هنا.</Text></View>}
        ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { padding: 20, paddingBottom: 30 },
  header: { alignItems: "flex-end" },
  kicker: { color: "#206A5D", fontSize: 12, fontWeight: "800" },
  title: { color: "#1E2D2A", fontSize: 27, fontWeight: "800", marginTop: 4 },
  subtitle: { color: "#70817B", fontSize: 14, marginTop: 7, textAlign: "right" },
  uploadButton: { marginTop: 19, padding: 15, borderRadius: 19, backgroundColor: "#206A5D", flexDirection: "row-reverse", alignItems: "center", gap: 12 },
  uploadIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#3E8275", alignItems: "center", justifyContent: "center" },
  uploadCopy: { flex: 1, alignItems: "flex-end" },
  uploadTitle: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  uploadSub: { color: "#CDE8E0", fontSize: 11, marginTop: 4, textAlign: "right" },
  sourceHeader: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 24, marginBottom: 10 },
  sectionTitle: { color: "#263630", fontSize: 17, fontWeight: "800" },
  sectionCaption: { color: "#7A8C86", fontSize: 11, fontWeight: "700" },
  sourceRow: { minHeight: 72, backgroundColor: "#FFFFFF", borderColor: "#E4EAE6", borderWidth: 1, borderRadius: 17, paddingHorizontal: 13, flexDirection: "row-reverse", alignItems: "center", gap: 10, marginBottom: 8 },
  sourceIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  sourceCopy: { flex: 1, alignItems: "flex-end" },
  sourceTitle: { color: "#263630", fontSize: 14, fontWeight: "800" },
  sourceDesc: { color: "#798B85", fontSize: 11, marginTop: 4, textAlign: "right" },
  waitBadge: { backgroundColor: "#F7F0E5", borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 },
  waitText: { color: "#A4732C", fontSize: 10, fontWeight: "800" },
  filesLabel: { color: "#657773", fontSize: 13, fontWeight: "800", textAlign: "right", marginTop: 17, marginBottom: 9 },
  fileCard: { backgroundColor: "#FFFFFF", borderColor: "#E4EAE6", borderWidth: 1, borderRadius: 17, padding: 13, flexDirection: "row-reverse", alignItems: "center", gap: 11 },
  fileIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: "#EAF4EF", alignItems: "center", justifyContent: "center" },
  fileCopy: { flex: 1, alignItems: "flex-end" },
  fileName: { color: "#263630", fontSize: 14, fontWeight: "800", textAlign: "right", maxWidth: "100%" },
  fileMeta: { color: "#788A84", fontSize: 11, marginTop: 4, textAlign: "right" },
  empty: { backgroundColor: "#FFFFFF", borderRadius: 20, borderWidth: 1, borderColor: "#E4EAE6", padding: 28, alignItems: "center" },
  emptyTitle: { color: "#314A43", fontSize: 17, fontWeight: "800", marginTop: 10 },
  emptyCopy: { color: "#71827C", fontSize: 13, lineHeight: 20, marginTop: 6, textAlign: "center" },
  pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
});
