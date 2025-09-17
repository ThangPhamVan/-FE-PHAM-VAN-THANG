// usePricesQuery.ts
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

interface PriceBookDetail {
  currency: string;
  price: number;
  date?: string;
}
export type PriceBooks = PriceBookDetail[];

export function buildLatestPriceBookArray(rows: PriceBooks = []): PriceBooks {
  const latest = new Map<string, PriceBookDetail & { ts: number }>();

  for (const { currency, price, date } of rows) {
    if (!currency) continue;
    const num = Number(price);
    if (!Number.isFinite(num) || num <= 0) continue;

    const ts = date ? Date.parse(date) : 0;
    const prev = latest.get(currency);

    if (!prev || ts >= prev.ts) {
      latest.set(currency, { currency, price: num, date, ts });
    }
  }

  return Array.from(latest.values())
    .sort((a, b) => a.currency.localeCompare(b.currency));
}

const DEFAULT_URL = "https://interview.switcheo.com/prices.json";

async function fetchPricesRaw(apiUrl: string, signal?: AbortSignal): Promise<PriceBookDetail[]> {
  const res = await fetch(apiUrl, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function usePricesQuery(
  apiUrl: string = DEFAULT_URL,
  options?: Omit<
    UseQueryOptions<PriceBookDetail[], Error, PriceBooks, [string, string]>,
    "queryKey" | "queryFn" | "select"
  >
) {
  return useQuery<PriceBookDetail[], Error, PriceBooks, [string, string]>({
    queryKey: ["prices", apiUrl],
    queryFn: ({ signal }) => fetchPricesRaw(apiUrl, signal),
    select: (rows) => buildLatestPriceBookArray(rows),
    ...(options ?? {}),
  });
}
