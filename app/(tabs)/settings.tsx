import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { startOAuthLogin } from "@/constants/oauth";

const showTelegramGuide = () => router.push("/telegram");
const showWhatsAppGuide = () => Alert.alert("ربط واتساب للأعمال", "هذا الربط يحتاج حساب WhatsApp Business Platform ورقم أعمال مُتحققاً، إضافة إلى رمز وصول ورابط استقبال رسمي. لا تستخدم نسخة واتساب الشخصية أو تشارك رمزاً في الدردشة.", [{ text: "حسنًا" }]);

function ConnectionCard({ name, description, icon, color, onPress }: { name: string; description: string; icon: keyof typeof MaterialIcons.glyphMap; color: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.connection, pressed && styles.pressed]}><View style={[styles.connectionIcon, { backgroundColor: color }]}><MaterialIcons name={icon} size={21} color="#FFFFFF" /></View><View style={styles.connectionCopy}><Text style={styles.connectionName}>{name}</Text><Text style={styles.connectionDescription}>{description}</Text></View><View style={styles.setupBadge}><Text style={styles.setupText}>إعداد</Text></View><MaterialIcons name="chevron-left" size={20} color="#80918B" /></Pressable>;
}

export default function SettingsScreen() {
  const { isAuthenticated, loading } = useAuth();
  const handleLogin = () => { void startOAuthLogin(); };

  return (
    <ScreenContainer className="flex-1" containerClassName="bg-background">
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}><Text style={styles.kicker}>مصادرك وإعداداتك</Text><Text style={styles.title}>الإعدادات</Text><Text style={styles.subtitle}>ابدأ بالربط عندما تكون معلومات حساباتك جاهزة.</Text></View>
        <View style={styles.notice}><MaterialIcons name="shield" size={22} color="#206A5D" /><View style={styles.noticeCopy}><Text style={styles.noticeTitle}>خصوصيتك أولاً</Text><Text style={styles.noticeText}>رموز الوصول تُحفظ في إعدادات آمنة عند تفعيل الربط، ولا تُرسل في المحادثات.</Text></View></View>
        <View style={styles.syncCard}><View style={styles.syncIcon}><MaterialIcons name={isAuthenticated ? "cloud-done" : "cloud-off"} size={22} color="#206A5D" /></View><View style={styles.syncCopy}><Text style={styles.syncTitle}>{loading ? "جارٍ التحقق…" : isAuthenticated ? "المزامنة السحابية مفعّلة" : "سجّل الدخول للمزامنة"}</Text><Text style={styles.syncText}>{isAuthenticated ? "ستظهر مهام تيليجرام تلقائياً داخل التطبيق." : "تسجيل الدخول يربط مهام البوت بمساحتك الخاصة."}</Text></View>{!isAuthenticated && <Pressable onPress={handleLogin} style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]}><Text style={styles.loginText}>دخول</Text></Pressable>}</View>

        <Text style={styles.sectionTitle}>الحسابات والقنوات</Text>
        <ConnectionCard name="تيليجرام" description="اربط حسابك واختر القنوات والمجموعات وكلمات التركيز" icon="send" color="#229ED9" onPress={showTelegramGuide} />
        <ConnectionCard name="واتساب للأعمال" description="تنظيم طلبات ورسائل العملاء عبر واجهة الأعمال الرسمية" icon="chat" color="#25D366" onPress={showWhatsAppGuide} />
        <Pressable onPress={() => router.push("/assistant" as never)} style={({ pressed }) => [styles.connection, pressed && styles.pressed]}><MaterialIcons name="auto-awesome" size={20} color="#9D6A2A" /><Text style={styles.connectionName}>تحدث مع معين ورتّب يومك</Text><MaterialIcons name="chevron-left" size={20} color="#9D6A2A" /></Pressable>

        <Text style={styles.sectionTitle}>طريقة العمل</Text>
        <View style={styles.flowCard}><View style={styles.flowStep}><View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View><Text style={styles.flowText}>ترسل رسالة أو تضيف ملفاً</Text></View><View style={styles.flowArrow}><MaterialIcons name="south" size={18} color="#8DA39A" /></View><View style={styles.flowStep}><View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View><Text style={styles.flowText}>تتحول إلى مهمة قابلة للتنظيم</Text></View><View style={styles.flowArrow}><MaterialIcons name="south" size={18} color="#8DA39A" /></View><View style={styles.flowStep}><View style={styles.stepNumber}><Text style={styles.stepNumberText}>3</Text></View><Text style={styles.flowText}>تظهر في جدولك وتنجزها بوضوح</Text></View></View>
        <View style={styles.localNote}><MaterialIcons name="storage" size={20} color="#5C746B" /><Text style={styles.localText}>المهام اليدوية تبقى على الجهاز، ومهام تيليجرام المضافة عبر البوت تُزامن بعد تسجيل الدخول.</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 30 }, header: { alignItems: "flex-end" }, kicker: { color: "#206A5D", fontSize: 12, fontWeight: "800" }, title: { color: "#1E2D2A", fontSize: 29, fontWeight: "800", marginTop: 4 }, subtitle: { color: "#70817B", fontSize: 14, marginTop: 7, textAlign: "right" }, notice: { flexDirection: "row-reverse", gap: 11, alignItems: "flex-start", backgroundColor: "#EAF5F0", borderRadius: 17, padding: 14, marginTop: 20 }, noticeCopy: { flex: 1, alignItems: "flex-end" }, noticeTitle: { color: "#274B40", fontSize: 14, fontWeight: "800", textAlign: "right" }, noticeText: { color: "#567269", fontSize: 12, lineHeight: 18, marginTop: 4, textAlign: "right" }, syncCard: { flexDirection: "row-reverse", alignItems: "center", gap: 10, marginTop: 12, backgroundColor: "#FFFFFF", borderColor: "#E4EAE6", borderWidth: 1, borderRadius: 17, padding: 13 }, syncIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: "#EAF4EF", alignItems: "center", justifyContent: "center" }, syncCopy: { flex: 1, alignItems: "flex-end" }, syncTitle: { color: "#263630", fontSize: 13, fontWeight: "800", textAlign: "right" }, syncText: { color: "#788A84", fontSize: 11, lineHeight: 16, marginTop: 3, textAlign: "right" }, loginButton: { backgroundColor: "#206A5D", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 }, loginText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" }, sectionTitle: { color: "#263630", fontSize: 17, fontWeight: "800", textAlign: "right", marginTop: 24, marginBottom: 10 }, connection: { minHeight: 80, backgroundColor: "#FFFFFF", borderColor: "#E4EAE6", borderWidth: 1, borderRadius: 17, padding: 13, flexDirection: "row-reverse", alignItems: "center", gap: 10, marginBottom: 8 }, connectionIcon: { width: 41, height: 41, borderRadius: 13, alignItems: "center", justifyContent: "center" }, connectionCopy: { flex: 1, alignItems: "flex-end" }, connectionName: { color: "#263630", fontSize: 14, fontWeight: "800", textAlign: "right" }, connectionDescription: { color: "#788A84", fontSize: 11, lineHeight: 16, marginTop: 3, textAlign: "right" }, setupBadge: { backgroundColor: "#F7F0E5", borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 }, setupText: { color: "#A4732C", fontSize: 10, fontWeight: "800" }, flowCard: { backgroundColor: "#FFFFFF", borderColor: "#E4EAE6", borderWidth: 1, borderRadius: 18, padding: 16 }, flowStep: { flexDirection: "row-reverse", alignItems: "center", gap: 10 }, stepNumber: { width: 27, height: 27, borderRadius: 14, backgroundColor: "#E7F3EE", alignItems: "center", justifyContent: "center" }, stepNumberText: { color: "#206A5D", fontSize: 12, fontWeight: "800" }, flowText: { color: "#40564E", fontSize: 13, fontWeight: "700", textAlign: "right" }, flowArrow: { alignItems: "flex-end", paddingRight: 4, marginVertical: 4 }, localNote: { flexDirection: "row-reverse", gap: 9, alignItems: "center", backgroundColor: "#F1F4F2", borderRadius: 14, padding: 13, marginTop: 20 }, localText: { flex: 1, color: "#5B7169", fontSize: 12, lineHeight: 18, textAlign: "right" }, pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
});
