import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const signupSchema = z.object({
  email: z.string().email(),
  maxBudget: z.number().positive(),
  regions: z.array(z.enum(["domestic", "europe", "mexico_caribbean", "all"])).min(1),
  notificationsEnabled: z.boolean().optional().default(true),
});

const updateSchema = z.object({
  maxBudget: z.number().positive().nullable().optional(),
  regions: z.array(z.enum(["domestic", "europe", "mexico_caribbean", "all"])).nullable().optional(),
  notificationsEnabled: z.boolean().nullable().optional(),
});

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    maxBudget: Number(user.maxBudget),
    regions: user.regions,
    notificationsEnabled: user.notificationsEnabled,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/signup", async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
  }

  const { email, maxBudget, regions, notificationsEnabled } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    return res.status(409).json({ error: "User already exists" });
  }

  const [user] = await db.insert(usersTable).values({
    email,
    maxBudget: maxBudget.toString(),
    regions,
    notificationsEnabled,
  }).returning();

  return res.status(201).json(formatUser(user));
});

router.get("/:email", async (req, res) => {
  const email = decodeURIComponent(req.params.email);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  return res.json(formatUser(user));
});

router.patch("/:email", async (req, res) => {
  const email = decodeURIComponent(req.params.email);
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!existing) {
    return res.status(404).json({ error: "User not found" });
  }

  const updates: Partial<typeof usersTable.$inferInsert> = {};
  const { maxBudget, regions, notificationsEnabled } = parsed.data;
  if (maxBudget != null) updates.maxBudget = maxBudget.toString();
  if (regions != null) updates.regions = regions;
  if (notificationsEnabled != null) updates.notificationsEnabled = notificationsEnabled;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.email, email)).returning();
  return res.json(formatUser(user));
});

export default router;
