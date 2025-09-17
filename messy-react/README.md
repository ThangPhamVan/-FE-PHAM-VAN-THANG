## 1. Type Mismatches & Unsafe `any`
- `WalletBalance` missing `blockchain` field
- `getPriority(blockchain: any)` uses `any` instead of a typed union or map → loses type safety and autocomplete.

---

## 2. Incorrect Filtering Logic and Undefined Variable
```ts
if (lhsPriority > -99) {
  if (balance.amount <= 0) {
    return true;
  }
}
```
- `lhsPriority` is **undefined**, should be `balancePriority`.  
- Filtering for `amount <= 0` is logically incorrect (likely should filter **out** empty balances).

---

## 3. Broken / Incomplete Sort Comparator
- Missing return of `0` when priorities are equal → unstable ordering across engines.  
- No deterministic tie-breaker → UI can "jump" on re-renders.

---

## 4. Redundant Dependencies in `useMemo`
- `prices` is included in `useMemo` dependency array but never used → unnecessary recomputation.

---

## 5. Incorrect Typing in `rows` Mapping
```ts
sortedBalances.map((balance: FormattedWalletBalance, index: number) => { ... })
```
- should be `FormattedWalletBalance` (as `sortedBalances` lack `formatted`).  

---

## 6. Key Anti-Pattern
- Using `index` as React `key`.  
- Leads to reconciliation issues when items reorder. Prefer `currency` or `blockchain`.

---

## 7. Possible `NaN` for USD Value
```ts
const usdValue = prices[balance.currency] * balance.amount;
```
- If `prices[balance.currency]` is `undefined`, result becomes `NaN`.  
- Needs safe default (e.g., `?? 0`).

---

## 8. Recreating Helpers Every Render
- `getPriority` is declared inside the component.  
- Pure function → can be hoisted outside to avoid re-creation.

---

## 9. Magic Numbers & Sentinel Values
- Priorities use raw numbers (`100, 50, 30, 20, -99`).  
- Better: define an enum/map for readability and maintainability.

---

## 10. Unused `children` Prop
- `children` is destructured but never rendered.  
- Confusing and unnecessary.

---

## 11. Spreading Non-DOM Props onto a `div`
- `{...rest}` from `BoxProps` may leak invalid DOM attributes.  
- Should filter or wrap with a proper component.

---


## 12. No Memoization of Rows
- `rows` are re-created on every render.  
- Can be memoized alongside `sortedBalances` to reduce work.

