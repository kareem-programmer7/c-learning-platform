import { Router, type IRouter } from "express";
import { db, lessonsTable, progressTable } from "@workspace/db";
import { eq, asc, sql } from "drizzle-orm";
import { CreateLessonBody, UpdateLessonBody, GetLessonParams, UpdateLessonParams, DeleteLessonParams, GetLessonsQueryParams } from "@workspace/api-zod";
import { requireAdmin, optionalAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/lessons", optionalAuth, async (req, res): Promise<void> => {
  const qp = GetLessonsQueryParams.safeParse(req.query);
  const moduleFilter = qp.success && qp.data.module ? qp.data.module : null;

  let query = db.select().from(lessonsTable).orderBy(asc(lessonsTable.moduleNumber), asc(lessonsTable.orderIndex));

  let lessons;
  if (moduleFilter) {
    lessons = await db.select().from(lessonsTable)
      .where(eq(lessonsTable.moduleNumber, moduleFilter))
      .orderBy(asc(lessonsTable.orderIndex));
  } else {
    lessons = await query;
  }

  res.json(lessons.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
    syntax: l.syntax ?? null,
    example: l.example ?? null,
    output: l.output ?? null,
    notes: l.notes ?? null,
  })));
});

router.post("/lessons", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [lesson] = await db.insert(lessonsTable).values(parsed.data).returning();

  res.status(201).json({
    ...lesson,
    createdAt: lesson.createdAt.toISOString(),
    syntax: lesson.syntax ?? null,
    example: lesson.example ?? null,
    output: lesson.output ?? null,
    notes: lesson.notes ?? null,
  });
});

router.get("/lessons/:id", optionalAuth, async (req, res): Promise<void> => {
  const params = GetLessonParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid lesson ID" });
    return;
  }

  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, params.data.id));
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  res.json({
    ...lesson,
    createdAt: lesson.createdAt.toISOString(),
    syntax: lesson.syntax ?? null,
    example: lesson.example ?? null,
    output: lesson.output ?? null,
    notes: lesson.notes ?? null,
  });
});

router.patch("/lessons/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateLessonParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid lesson ID" });
    return;
  }

  const parsed = UpdateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [lesson] = await db.update(lessonsTable)
    .set(parsed.data)
    .where(eq(lessonsTable.id, params.data.id))
    .returning();

  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  res.json({
    ...lesson,
    createdAt: lesson.createdAt.toISOString(),
    syntax: lesson.syntax ?? null,
    example: lesson.example ?? null,
    output: lesson.output ?? null,
    notes: lesson.notes ?? null,
  });
});

router.delete("/lessons/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteLessonParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid lesson ID" });
    return;
  }

  const [deleted] = await db.delete(lessonsTable).where(eq(lessonsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  res.sendStatus(204);
});

const MODULE_METADATA: Record<number, { title: string; description: string }> = {
  1: { title: "Introduction to C", description: "History, structure of a C program, compilation, and your first program." },
  2: { title: "Variables & Data Types", description: "Integer, float, char, double — declaring and initializing variables." },
  3: { title: "Operators", description: "Arithmetic, relational, logical, bitwise, and assignment operators." },
  4: { title: "Control Statements", description: "if/else, switch, while, do-while, for loops — controlling program flow." },
  5: { title: "Functions", description: "Defining, calling, passing arguments, return values, and recursion." },
  6: { title: "Arrays & Strings", description: "1D/2D arrays, string handling functions, character arrays." },
  7: { title: "Pointers", description: "Pointer basics, pointer arithmetic, pointers and arrays, function pointers." },
  8: { title: "Structures & Unions", description: "struct, union, typedef, nested structures, and practical usage." },
  9: { title: "File Handling", description: "fopen, fclose, fread, fwrite, fprintf, fscanf — working with files." },
  10: { title: "Advanced Concepts", description: "Dynamic memory, preprocessor directives, bitwise operations, and more." },
};

router.get("/modules", optionalAuth, async (req, res): Promise<void> => {
  const userId = req.user?.userId;

  const lessonCounts = await db
    .select({
      moduleNumber: lessonsTable.moduleNumber,
      count: sql<number>`count(*)::int`,
    })
    .from(lessonsTable)
    .groupBy(lessonsTable.moduleNumber);

  let completedMap: Record<number, number> = {};
  if (userId) {
    const completedRows = await db
      .select({
        moduleNumber: lessonsTable.moduleNumber,
        count: sql<number>`count(*)::int`,
      })
      .from(progressTable)
      .innerJoin(lessonsTable, eq(progressTable.lessonId, lessonsTable.id))
      .where(eq(progressTable.userId, userId))
      .groupBy(lessonsTable.moduleNumber);

    for (const row of completedRows) {
      completedMap[row.moduleNumber] = row.count;
    }
  }

  const modules = [];
  for (let m = 1; m <= 10; m++) {
    const meta = MODULE_METADATA[m] ?? { title: `Module ${m}`, description: "" };
    const countRow = lessonCounts.find((r) => r.moduleNumber === m);
    modules.push({
      moduleNumber: m,
      title: meta.title,
      description: meta.description,
      lessonCount: countRow?.count ?? 0,
      completedCount: completedMap[m] ?? 0,
    });
  }

  res.json(modules);
});

export default router;
