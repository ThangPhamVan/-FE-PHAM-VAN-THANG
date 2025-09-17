type Blockchain = "Osmosis" | "Ethereum" | "Arbitrum" | "Zilliqa" | "Neo";

interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: Blockchain;
}

interface Props extends BoxProps {}


// Prefer a constant map over switch + sentinel numbers
const PRIORITY: Record<Blockchain, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

const getPriority = (blockchain: Blockchain): number => PRIORITY?.[blockchain] ?? -99;

const WalletPage: FC<Props> = (props: Props) => {
  const { children, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  const sortedBalances = useMemo(() => {
    const formatted = balances.map((b) => ({
      ...b,
      priority: getPriority(b.blockchain),
    }));

    const filtered = formatted.filter((balance: WalletBalance) => {
      // Keep only balances with valid priority AND positive amounts
      return balance.priority > -99 && balance.amount > 0;
		});

    return filtered.sort((lhs: WalletBalance, rhs: WalletBalance) => {
			const byPriority = rhs.priority - lhs.priority;
      if (byPriority !== 0) return byPriority;
      return lhs.currency.localeCompare(rhs.currency);
    });
  }, [balances]);

  const rows = useMemo(() => {
  return sortedBalances.map((balance) => {
    const price = prices?.[balance.currency] ?? 0;
    const usdValue = price * balance.amount;
    const formatted = balance.amount.toFixed();

    return (
      <WalletRow
        className={classes.row}
        key={balance.currency}
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={formatted}
      />
    );
  });
}, [sortedBalances, prices]); 

  return (
    <Box {...rest}>
      {rows}
    </Box>
  )
}