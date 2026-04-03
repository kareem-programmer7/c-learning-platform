import { Router, type IRouter } from "express";
import { db, usersTable, lessonsTable, programsTable, progressTable } from "@workspace/db";
import { eq, sql, gte } from "drizzle-orm";
import { DeleteUserParams } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/admin/users", requireAdmin, async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);

  const progressCounts = await db
    .select({
      userId: progressTable.userId,
      count: sql<number>`count(*)::int`,
    })
    .from(progressTable)
    .groupBy(progressTable.userId);

  const countMap: Record<number, number> = {};
  for (const row of progressCounts) {
    countMap[row.userId] = row.count;
  }

  res.json(users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
    completedLessons: countMap[u.id] ?? 0,
  })));
});

router.delete("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteUserParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const [
    totalUsersResult,
    totalLessonsResult,
    totalProgramsResult,
    totalProgressResult,
    activeUsersResult,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(usersTable),
    db.select({ count: sql<number>`count(*)::int` }).from(lessonsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(programsTable),
    db.select({ count: sql<number>`count(*)::int` }).from(progressTable),
    db.select({ count: sql<number>`count(distinct ${progressTable.userId})::int` })
      .from(progressTable)
      .where(gte(progressTable.completedAt, oneWeekAgo)),
  ]);

  res.json({
    totalUsers: totalUsersResult[0]?.count ?? 0,
    totalLessons: totalLessonsResult[0]?.count ?? 0,
    totalPrograms: totalProgramsResult[0]?.count ?? 0,
    totalProgressEntries: totalProgressResult[0]?.count ?? 0,
    activeUsersThisWeek: activeUsersResult[0]?.count ?? 0,
  });
});

export default router;
