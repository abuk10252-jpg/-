import { invokeLLM } from "./_core/llm";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function generateStudySuggestion(input: { subjects: string; pending: string; files: string; goal: string }) {
  const result = await invokeLLM({
    model: "gpt-5-mini",
    maxTokens: 700,
    messages: [
      { role: "system", content: "أنت مساعد مذاكرة عربي عملي اسمه معين. اقترح خطة قصيرة قابلة للتنفيذ، لا تخترع مراجع أو معلومات غير موجودة، واذكر ما يحتاج مراجعة. أجب بالعربية الواضحة وبنبرة ودودة." },
      { role: "user", content: `بيانات الطالب:\nالمواد: ${input.subjects || "غير محددة"}\nالمهام المعلقة: ${input.pending || "لا توجد"}\nالملفات: ${input.files || "لا توجد"}\nالهدف: ${input.goal || "تنظيم المذاكرة"}\n\nأعطني: ماذا أقرأ الآن، جلسة 45 دقيقة، وما أراجعه في النهاية.` },
    ],
  });
  const content = result.choices[0]?.message.content;
  return typeof content === "string" ? content : "رتّب جلسة قصيرة: اقرأ جزءاً واحداً، اكتب ملخصاً من خمس نقاط، ثم اختبر نفسك بثلاثة أسئلة.";
}

export async function chatWithStudyAssistant(input: { messages: ChatMessage[]; context: string }) {
  const safeMessages = input.messages.slice(-12).map((message) => ({ role: message.role, content: message.content.slice(0, 4000) }));
  const result = await invokeLLM({
    model: "gpt-5-mini",
    maxTokens: 900,
    messages: [
      { role: "system", content: `أنت «معين»، مساعد عربي للمذاكرة والمهام. تحدث مع الطالب بلطف واختصار، اسأل سؤالاً توضيحياً إذا كان الطلب غامضاً، وحوّل الكلام إلى خطوات عملية. يمكنك اقتراح ترتيب الملفات، جلسات مذاكرة، مراجعة متباعدة، ومهام يومية. لا تدّعي أنك نفذت شيئاً داخل Telegram أو الملفات إلا إذا ظهر في السياق. سياق الطالب الحالي:\n${input.context.slice(0, 6000)}` },
      ...safeMessages,
    ],
  });
  const content = result.choices[0]?.message.content;
  return typeof content === "string" ? content : "أنا معك. قل لي المادة أو المهمة التي تريد ترتيبها الآن.";
}
