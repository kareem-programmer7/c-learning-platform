import { Router, type IRouter } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { AskChatbotBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "dummy",
});

const SYSTEM_PROMPT = `You are an expert C programming tutor. Your role is to:
1. Answer questions about C programming clearly and concisely
2. Provide working code examples when relevant
3. Explain concepts step by step
4. Help debug C code issues
5. Cover all C topics: variables, data types, operators, control flow, functions, arrays, strings, pointers, structures, file handling, memory management

When providing code examples:
- Always use proper C syntax
- Include comments to explain key parts
- Show expected output when relevant
- Format code clearly

Keep responses focused and educational. If asked non-C questions, politely redirect to C programming topics.`;

const router: IRouter = Router();

router.post("/chatbot/ask", requireAuth, async (req, res): Promise<void> => {
  const parsed = AskChatbotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;
  const { question } = parsed.data;

  const recentMessages = await db.select().from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, userId))
    .orderBy(asc(chatMessagesTable.createdAt))
    .limit(20);

  const chatHistory = recentMessages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  chatHistory.push({ role: "user", content: question });

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...chatHistory,
    ],
  });

  const answer = completion.choices[0]?.message?.content ?? "I couldn't generate a response. Please try again.";

  await db.insert(chatMessagesTable).values({ userId, role: "user", content: question });
  const [assistantMsg] = await db.insert(chatMessagesTable).values({ userId, role: "assistant", content: answer }).returning();

  res.json({ answer, messageId: assistantMsg.id });
});

router.get("/chatbot/history", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const messages = await db.select().from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, userId))
    .orderBy(asc(chatMessagesTable.createdAt))
    .limit(100);

  res.json(messages.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.delete("/chatbot/history", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  await db.delete(chatMessagesTable).where(eq(chatMessagesTable.userId, userId));
  res.sendStatus(204);
});

export default router;
