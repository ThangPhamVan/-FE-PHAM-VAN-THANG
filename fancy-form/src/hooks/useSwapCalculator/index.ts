import { useMemo } from "react";
import BigNumber from "bignumber.js";
import { PriceBooks } from "../usePricesQuery";

BigNumber.set({
  ROUNDING_MODE: BigNumber.ROUND_DOWN, // usually round down for swaps
});


type UseSwapCalculatorConfig = {
  /** Default decimal places for display formatting */
  defaultDisplayDp?: number;
};

export const useSwapCalculator = (
  prices: PriceBooks,
  config: UseSwapCalculatorConfig = {}
)  => {
  const { defaultDisplayDp = 6 } = config;

  // Preprocess price map into BigNumber form
  const bnPrices = useMemo(() => {
    const map = new Map<string, BigNumber>();

    if (!prices || prices.length === 0) return map;

    for (const [sym, price] of prices.map((p) => [p.currency, p.price])) {
      if (Number.isFinite(price) && Number(price) > 0) {
        map.set(sym.toString(), new BigNumber(price));
      }
    }
    return map;
  }, [prices]);

  /** Basic validation checks */
  const validate = (from: string, to: string, amount?: string | number) => {
    const fp = bnPrices.get(from);
    const tp = bnPrices.get(to);
    if (!fp) return `Missing or invalid price for '${from}'`;
    if (!tp) return `Missing or invalid price for '${to}'`;
    if (amount !== undefined && !(new BigNumber(amount).gt(0))) {
      return "Amount must be greater than 0";
    }
    return null;
  };

  /** Rate: 1 FROM = ? TO (fromPrice / toPrice) */
  const getRate = (from: string, to: string): BigNumber => {
    const err = validate(from, to);
    if (err) return new BigNumber(0);
    const fp = bnPrices.get(from)!;
    const tp = bnPrices.get(to)!;
    return fp.div(tp);
  };

  const getAmountOut = async (
    amount: string | number,
    from: string,
    to: string
  ): Promise<string> => {
    const err = validate(from, to, amount);
    if (err) return format(new BigNumber(0));
    const rate = getRate(from, to);
    if (rate.isZero()) return format(new BigNumber(0));
    return new Promise((resolve) => setTimeout(() => {
      const amountOut = new BigNumber(amount).multipliedBy(rate);
      resolve(format(amountOut));
    }, 500)); // simulate async delay
  };

  const getUpdatedCurrentTime = (from: string) => {
    const foundCurrentCurrency = prices.find((p) => p.currency === from)?.date || '';
    if (!foundCurrentCurrency) return '';
    const date = new Date(foundCurrentCurrency);
    return date.toUTCString();
  };

  /** Utility: format BigNumber to string for display */
  const format = (v: BigNumber.Value, dp = defaultDisplayDp) =>
    new BigNumber(v).toFixed(dp).replace(/\.?0+$/, ""); // trim trailing zeros

  return {
    getRate,         // BigNumber
    getAmountOut,    // BigNumber
    format,          // (value, dp?) => string
    validate,        // (from,to,amount?) => string|null,
    getUpdatedCurrentTime, // (from) => string (date)
  };
}