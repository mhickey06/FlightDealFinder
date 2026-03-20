import { addDays, format, parseISO, differenceInDays } from "date-fns";

export const BASELINES: Record<string, number> = {
  LAX: 200,
  JFK: 250,
  LGA: 250,
  ORD: 180,
  MIA: 300,
  CUN: 400,
  LHR: 900,
  CDG: 850,
};

export const DESTINATION_INFO: Record<string, { city: string; country: string; region: string; airline?: string }> = {
  LAX: { city: "Los Angeles", country: "United States", region: "domestic", airline: "United" },
  JFK: { city: "New York", country: "United States", region: "domestic", airline: "Delta" },
  LGA: { city: "New York", country: "United States", region: "domestic", airline: "American" },
  ORD: { city: "Chicago", country: "United States", region: "domestic", airline: "United" },
  MIA: { city: "Miami", country: "United States", region: "domestic", airline: "American" },
  CUN: { city: "Cancún", country: "Mexico", region: "mexico_caribbean", airline: "Southwest" },
  LHR: { city: "London", country: "United Kingdom", region: "europe", airline: "British Airways" },
  CDG: { city: "Paris", country: "France", region: "europe", airline: "Air France" },
};

export function scoreDeal(price: number, baselinePrice: number): { score: string; label: string } | null {
  const discount = (baselinePrice - price) / baselinePrice;
  if (discount > 0.5) return { score: "insane", label: "INSANE DEAL" };
  if (discount > 0.3) return { score: "great", label: "GREAT DEAL" };
  if (discount > 0.2) return { score: "good", label: "GOOD DEAL" };
  return null;
}

type GenerateOptions = {
  departureDate?: string | null;
  returnDate?: string | null;
};

export function generateSeedDeals(options: GenerateOptions = {}) {
  const today = new Date();

  // Parse user-provided dates if available
  let userDeparture: Date | null = null;
  let userReturn: Date | null = null;

  if (options.departureDate) {
    try {
      userDeparture = parseISO(options.departureDate);
    } catch {
      userDeparture = null;
    }
  }
  if (options.returnDate) {
    try {
      userReturn = parseISO(options.returnDate);
    } catch {
      userReturn = null;
    }
  }

  // Trip duration: use provided, or default 5-9 days
  const tripDuration = userDeparture && userReturn
    ? Math.max(1, differenceInDays(userReturn, userDeparture))
    : null;

  const deals: Array<{
    destination: string;
    destinationCity: string;
    destinationCountry: string;
    region: string;
    price: number;
    baselinePrice: number;
    discountPercent: number;
    score: string;
    scoreLabel: string;
    departureDate: string;
    returnDate: string;
    bookingLink: string;
    airline: string | null;
  }> = [];

  const seedData = [
    { code: "JFK", price: 119 },
    { code: "CDG", price: 420 },
    { code: "LAX", price: 139 },
    { code: "CUN", price: 229 },
    { code: "LHR", price: 499 },
    { code: "ORD", price: 99 },
    { code: "MIA", price: 189 },
    { code: "LGA", price: 145 },
  ];

  for (const { code, price } of seedData) {
    const baseline = BASELINES[code];
    if (!baseline) continue;
    const result = scoreDeal(price, baseline);
    if (!result) continue;

    const info = DESTINATION_INFO[code];
    const discountPercent = Math.round(((baseline - price) / baseline) * 100);

    // Use user-specified departure or fall back to random 30-90 days out
    let departure: Date;
    let returnD: Date;

    if (userDeparture) {
      departure = userDeparture;
      if (userReturn) {
        returnD = userReturn;
      } else {
        const duration = 5 + Math.floor(Math.random() * 5);
        returnD = addDays(departure, duration);
      }
    } else {
      const daysOut = 30 + Math.floor(Math.random() * 60);
      departure = addDays(today, daysOut);
      const duration = tripDuration ?? (5 + Math.floor(Math.random() * 5));
      returnD = addDays(departure, duration);
    }

    // Build a Google Flights link with dates if available
    const depStr = format(departure, "yyyy-MM-dd");
    const retStr = format(returnD, "yyyy-MM-dd");
    const bookingLink = `https://www.google.com/flights?q=DEN+to+${code}&hl=en#flt=DEN.${code}.${depStr}*${code}.DEN.${retStr};c:USD;e:1;sd:1;t:f`;

    deals.push({
      destination: code,
      destinationCity: info.city,
      destinationCountry: info.country,
      region: info.region,
      price,
      baselinePrice: baseline,
      discountPercent,
      score: result.score,
      scoreLabel: result.label,
      departureDate: format(departure, "MMM d"),
      returnDate: format(returnD, "MMM d"),
      bookingLink,
      airline: info.airline ?? null,
    });
  }

  return deals;
}
