import { COOKIE_NAME } from "../shared/const.js";
import { z } from "zod";
import { chatWithStudyAssistant, generateStudySuggestion } from "./study-ai";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { ENV } from "./_core/env";
import { disconnectTelegramAccount, getStudyDocumentsForUser, getTelegramSources, getTelegramTasksForUser, toggleTelegramSource, toggleTelegramTask, updateStudyDocumentProgress } from "./db";
import { beginTelegramLogin, getTelegramAccountStatus, getTelegramDialogs, saveTelegramSourceSelection, syncTelegramSources, verifyTelegramCode, verifyTelegramPassword } from "./telegram-account";

function ownerId(ctx: { user: { openId: string } | null }) {
  const value = ctx.user?.openId || ENV.ownerOpenId;
  if (!value) throw new Error("No workspace owner is configured");
  return value;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => { const cookieOptions = getSessionCookieOptions(ctx.req); ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 }); return { success: true } as const; }),
  }),
  telegramTasks: router({
    list: protectedProcedure.query(({ ctx }) => getTelegramTasksForUser(ctx.user.openId)),
    publicList: publicProcedure.query(() => getTelegramTasksForUser(ENV.ownerOpenId)),
    toggle: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => toggleTelegramTask(ctx.user.openId, input.id)),
  }),
  telegramSources: router({
    list: protectedProcedure.query(({ ctx }) => getTelegramSources(ctx.user.openId)),
    toggle: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => toggleTelegramSource(ctx.user.openId, input.id)),
  }),
  studyAssistant: router({
    suggest: publicProcedure.input(z.object({ subjects: z.string().max(2000), pending: z.string().max(3000), files: z.string().max(3000), goal: z.string().max(500) })).mutation(({ input }) => generateStudySuggestion(input)),
    chat: publicProcedure.input(z.object({ messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) })).min(1).max(20), context: z.string().max(6000) })).mutation(({ input }) => chatWithStudyAssistant(input)),
  }),
  studyDocuments: router({
    list: protectedProcedure.query(({ ctx }) => getStudyDocumentsForUser(ctx.user.openId)),
    updateProgress: protectedProcedure.input(z.object({ id: z.number().int().positive(), pagesRead: z.number().int().nonnegative() })).mutation(({ ctx, input }) => updateStudyDocumentProgress(ctx.user.openId, input.id, input.pagesRead)),
  }),
  telegramAccount: router({
    status: publicProcedure.query(({ ctx }) => getTelegramAccountStatus(ownerId(ctx))),
    sendCode: publicProcedure.input(z.object({ phoneNumber: z.string().min(7).max(32) })).mutation(({ ctx, input }) => beginTelegramLogin(ownerId(ctx), input.phoneNumber)),
    verifyCode: publicProcedure.input(z.object({ requestId: z.string().uuid(), code: z.string().min(3).max(20) })).mutation(({ input }) => verifyTelegramCode(input.requestId, input.code)),
    verifyPassword: publicProcedure.input(z.object({ requestId: z.string().uuid(), password: z.string().min(1).max(256) })).mutation(({ input }) => verifyTelegramPassword(input.requestId, input.password)),
    disconnect: publicProcedure.mutation(({ ctx }) => disconnectTelegramAccount(ownerId(ctx))),
    dialogs: publicProcedure.query(({ ctx }) => getTelegramDialogs(ownerId(ctx))),
    sources: publicProcedure.query(({ ctx }) => getTelegramSources(ownerId(ctx))),
    saveSources: publicProcedure.input(z.object({ sources: z.array(z.object({ chatId: z.string().min(1).max(64), title: z.string().min(1).max(255), type: z.string().max(20), enabled: z.boolean(), keywords: z.string().max(2000), includeFiles: z.boolean(), includeMessages: z.boolean() })).max(500) })).mutation(({ ctx, input }) => saveTelegramSourceSelection(ownerId(ctx), input.sources)),
    sync: publicProcedure.mutation(({ ctx }) => syncTelegramSources(ownerId(ctx))),
  }),
});

export type AppRouter = typeof appRouter;
