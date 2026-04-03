import { Router, type IRouter } from "express";
import { db, progressTable, lessonsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { MarkLessonCompleteParams, MarkLessonIncompleteParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/progress", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const progress = await db.select().from(progressTable).where(eq(progressTable.userId, userId));

  res.json(progress.map((p) => ({
    ...p,
    completedAt: p.completedAt?.toISOString() ?? null,
  })));
});

router.post("/progress/:lessonId", requireAuth, async (req, res): Promise<void> => {
  const params = MarkLessonCompleteParams.safeParse({ lessonId: Number(req.params.lessonId) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid lesson ID" });
    return;
  }

  const userId = req.user!.userId;
  const { lessonId } = params.data;

  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, lessonId));
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  const existing = await db.select().from(progressTable)
    .where(and(eq(progressTable.userId, userId), eq(progressTable.lessonId, lessonId)));

  let progress;
  if (existing.length > 0) {
    const [updated] = await db.update(progressTable)
      .set({ completed: true, completedAt: new Date() })
      .where(and(eq(progressTable.userId, userId), eq(progressTable.lessonId, lessonId)))
      .returning();
    progress = updated;
  } else {
    const [inserted] = await db.insert(progressTable)
      .values({ userId, lessonId, completed: true })
      .returning();
    progress = inserted;
  }

  res.json({
    ...progress,
    completedAt: progress.completedAt?.toISOString() ?? null,
  });
});

router.delete("/progress/:lessonId", requireAuth, async (req, res): Promise<void> => {
  const params = MarkLessonIncompleteParams.safeParse({ lessonId: Number(req.params.lessonId) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid lesson ID" });
    return;
  }

  const userId = req.user!.userId;
  const { lessonId } = params.data;

  await db.delete(progressTable)
    .where(and(eq(progressTable.userId, userId), eq(progressTable.lessonId, lessonId)));

  res.sendStatus(204);
});

export default router;
