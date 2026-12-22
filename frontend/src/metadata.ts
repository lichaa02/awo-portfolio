// Only the Pages build of main opts into indexing.
export const indexable =
  import.meta.env.PROD && process.env.PORTFOLIO_PRODUCTION === "true";
