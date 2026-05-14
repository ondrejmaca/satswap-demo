export const fmt = (n: number, dec = 2): string =>
  isNaN(n)
    ? "—"
    : new Intl.NumberFormat("en-GB", {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      }).format(n);
