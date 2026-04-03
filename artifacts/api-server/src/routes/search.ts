import { Router, type IRouter } from "express";
import { db, lessonsTable, programsTable } from "@workspace/db";
import { ilike, or } from "drizzle-orm";
import { SearchQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/search", async (req, res): Promise<void> => {
  const parsed = SearchQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Search query is required" });
    return;
  }

  const { q } = parsed.data;
  const searchTerm = `%${q}%`;

  const [lessons, programs] = await Promise.all([
    db.select().from(lessonsTable).where(
      or(
        ilike(lessonsTable.title, searchTerm),
        ilike(lessonsTable.content, searchTerm),
      )
    ).limit(20),
    db.select().from(programsTable).where(
      or(
        ilike(programsTable.title, searchTerm),
        ilike(programsTable.problemStatement, searchTerm),
        ilike(programsTable.explanation, searchTerm),
      )
    ).limit(20),
  ]);

  res.json({
    lessons: lessons.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
      syntax: l.syntax ?? null,
      example: l.example ?? null,
      output: l.output ?? null,
      notes: l.notes ?? null,
    })),
    programs: programs.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() })),
    total: lessons.length + programs.length,
  });
});

export default router;
