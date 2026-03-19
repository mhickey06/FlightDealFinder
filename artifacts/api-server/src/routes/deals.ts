import { Router, type IRouter } from "express";
import { db, dealsTable } from "@workspace/db";
import { generateSeedDeals } from "../lib/deals-engine.js";
import { z } from "zod";
import { and, gte, eq, lte } from "drizzle-orm";

const router: IRouter = Router();

function formatDeal(deal: typeof dealsTable.$inferSelect) {
  return {
    id: deal.id,
    destination: deal.destination,
    destinationCity: deal.destinationCity,
    destinationCountry: deal.destinationCountry,
    region: deal.region,
    price: Number(deal.price),
    baselinePrice: Number(deal.baselinePrice),
    discountPercent: deal.discountPercent,
    score: deal.score,
    scoreLabel: deal.scoreLabel,
    departureDate: deal.departureDate,
    returnDate: deal.returnDate,
    bookingLink: deal.bookingLink,
    airline: deal.airline ?? null,
    createdAt: deal.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  const { region, maxPrice, minScore } = req.query;

  const conditions = [];

  if (region && region !== "all") {
    conditions.push(eq(dealsTable.region, region as string));
  }

  if (maxPrice) {
    const mp = Number(maxPrice);
    if (!isNaN(mp)) {
      conditions.push(lte(dealsTable.price, mp.toString()));
    }
  }

  if (minScore) {
    const scoreMap: Record<string, string[]> = {
      good: ["good", "great", "insane"],
      great: ["great", "insane"],
      insane: ["insane"],
    };
    const validScores = scoreMap[minScore as string];
    if (validScores && validScores.length > 0) {
      const { inArray } = await import("drizzle-orm");
      conditions.push(inArray(dealsTable.score, validScores));
    }
  }

  const deals = conditions.length > 0
    ? await db.select().from(dealsTable).where(and(...conditions))
    : await db.select().from(dealsTable);

  return res.json(deals.map(formatDeal));
});

router.post("/refresh", async (req, res) => {
  const seedDeals = generateSeedDeals();

  // Clear existing deals
  await db.delete(dealsTable);

  const inserted = await db.insert(dealsTable).values(
    seedDeals.map(d => ({
      ...d,
      price: d.price.toString(),
      baselinePrice: d.baselinePrice.toString(),
    }))
  ).returning();

  return res.json({
    dealsFound: seedDeals.length,
    dealsStored: inserted.length,
    message: `Successfully refreshed ${inserted.length} deals from Denver (DEN)`,
  });
});

router.post("/test-email", async (req, res) => {
  const schema = z.object({ email: z.string().email() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  // In a real app this would send via SendGrid. We just confirm success.
  return res.json({ message: `Test email digest would be sent to ${parsed.data.email}` });
});

export default router;
