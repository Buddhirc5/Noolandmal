const DAY = 86_400_000;

export interface PlanStep {
  title: string;
  date: Date;
  /** already behind us: do it now */
  now: boolean;
}

/**
 * Works back from the date a dress is needed: finished a couple of days early, a fitting
 * in the final week, and the order placed with the usual three weeks of sewing time.
 */
export function suggestedPlan(today: Date, neededBy: string): PlanStep[] | null {
  const end = new Date(`${neededBy}T00:00:00`);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((end.getTime() - start.getTime()) / DAY);
  if (!Number.isFinite(days) || days < 7) return null;
  const back = (n: number) => new Date(end.getTime() - n * DAY);
  const step = (title: string, date: Date) => ({ title, date: date < start ? start : date, now: date <= start });
  const early = days > 14 ? 2 : 1;
  return [step("Agree your quotation and pay the advance", back(25)), step("Measurements taken", back(22)), step("Fitting", back(early + 5)), step("Ready to collect or deliver", back(early))];
}
