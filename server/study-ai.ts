import { invokeLLM } from "./_core/llm";

export async function generateStudySuggestion(input: { subjects: string; pending: string; files: string; goal: string }) {
  const result = await invokeLLM({
    model: "gpt-5-mini",
    maxTokens: 700,
    messages: [
      { role: "system", content: "أنت مساعد مذاكرة عربي عملي. اقترح خطة قصيرة قابلة للتنفيذ، لا تخترع مراجع أو معلومات غير موجودة، واذكر ما يحتاج مراجعة. أجب باللهجة العربية الواضحة في نقاط قصيرة." },
      { role: "user", content: `بيانات الطالب:\nالمواد: ${input.subjects || "غير محددة"}\nالمهام المعلقة: ${input.pending || "لا توجد"}\nالملفات: ${input.files || "لا توجد"}\nالهدف: ${input.goal || "تنظيم المذاكرة"}\n\nأعطني: ماذا أقرأ الآن، جلسة 45 دقيقة، وما أراجعه في النهاية.` },
    ],
  });
  const content = result.choices[0]?.message.content;
  return typeof content === "string" ? content : "رتّب جلسة قصيرة: اقرأ جزءاً واحداً، اكتب ملخصاً من خمس نقاط، ثم اختبر نفسك بثلاثة أسئلة.";
}
