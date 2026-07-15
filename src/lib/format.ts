export const fmtPrice = (n: number | string) =>
  `Rs. ${Number(n).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;
