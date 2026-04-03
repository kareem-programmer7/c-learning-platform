import { Router, type IRouter } from "express";
import { db, lessonsTable, progressTable, programsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [totalLessonsResult, totalProgramsResult, userProgress, recentProgressRows] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(lessonsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(programsTable),
    db.select().from(progressTable).where(eq(progressTable.userId, userId)),
    db.select({
      lessonId: progressTable.lessonId,
      completedAt: progressTable.completedAt,
      lessonTitle: lessonsTable.title,
      moduleNumber: lessonsTable.moduleNumber,
    })
      .from(progressTable)
      .innerJoin(lessonsTable, eq(progressTable.lessonId, lessonsTable.id))
      .where(eq(progressTable.userId, userId))
      .orderBy(desc(progressTable.completedAt))
      .limit(5),
  ]);

  const totalLessons = totalLessonsResult[0]?.count ?? 0;
  const totalPrograms = totalProgramsResult[0]?.count ?? 0;
  const completedLessons = userProgress.length;
  const completionPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const completedIds = new Set(userProgress.map((p) => p.lessonId));
  const allLessons = await db.select().from(lessonsTable).orderBy(lessonsTable.moduleNumber, lessonsTable.orderIndex);
  const nextLesson = allLessons.find((l) => !completedIds.has(l.id));

  res.json({
    totalLessons,
    completedLessons,
    completionPercentage,
    totalPrograms,
    recentProgress: recentProgressRows.map((r) => ({
      lessonId: r.lessonId,
      lessonTitle: r.lessonTitle,
      moduleNumber: r.moduleNumber,
      completedAt: r.completedAt?.toISOString() ?? new Date().toISOString(),
    })),
    nextLesson: nextLesson
      ? { id: nextLesson.id, title: nextLesson.title, moduleNumber: nextLesson.moduleNumber }
      : null,
  });
});

export default router;
