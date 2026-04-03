import { Router, type IRouter } from "express";
import { db, programsTable } from "@workspace/db";
import { eq, asc, sql } from "drizzle-orm";
import {
  CreateProgramBody,
  UpdateProgramBody,
  GetProgramParams,
  UpdateProgramParams,
  DeleteProgramParams,
  GetProgramsQueryParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/programs", async (req, res): Promise<void> => {
  const qp = GetProgramsQueryParams.safeParse(req.query);
  const categoryFilter = qp.success && qp.data.category ? qp.data.category : null;

  let programs;
  if (categoryFilter) {
    programs = await db.select().from(programsTable)
      .where(eq(programsTable.category, categoryFilter))
      .orderBy(asc(programsTable.createdAt));
  } else {
    programs = await db.select().from(programsTable).orderBy(asc(programsTable.createdAt));
  }

  res.json(programs.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() })));
});

router.post("/programs", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateProgramBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [program] = await db.insert(programsTable).values(parsed.data).returning();
  res.status(201).json({ ...program, createdAt: program.createdAt.toISOString() });
});

router.get("/programs/:id", async (req, res): Promise<void> => {
  const params = GetProgramParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid program ID" });
    return;
  }

  const [program] = await db.select().from(programsTable).where(eq(programsTable.id, params.data.id));
  if (!program) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  res.json({ ...program, createdAt: program.createdAt.toISOString() });
});

router.patch("/programs/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateProgramParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid program ID" });
    return;
  }

  const parsed = UpdateProgramBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [program] = await db.update(programsTable)
    .set(parsed.data)
    .where(eq(programsTable.id, params.data.id))
    .returning();

  if (!program) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  res.json({ ...program, createdAt: program.createdAt.toISOString() });
});

router.delete("/programs/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteProgramParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid program ID" });
    return;
  }

  const [deleted] = await db.delete(programsTable).where(eq(programsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/program-categories", async (_req, res): Promise<void> => {
  const categories = await db
    .select({
      category: programsTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(programsTable)
    .groupBy(programsTable.category)
    .orderBy(asc(programsTable.category));

  res.json(categories);
});

export default router;
