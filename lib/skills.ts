export type SkillProgress = {
  streak: number;
  week: { day: string; done: boolean }[];
  doneToday: string[];
};

function shiftDay(day: string, by: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + by);
  return d.toISOString().slice(0, 10);
}

export function skillProgress(
  practices: { skill: string; day: string }[],
  today: string
): SkillProgress {
  const days = new Set(practices.map((p) => p.day));
  // Today is not over, so a streak up to yesterday still counts.
  let day = days.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day = shiftDay(day, -1);
  }
  return {
    streak,
    week: Array.from({ length: 7 }, (_, i) => {
      const d = shiftDay(today, i - 6);
      return { day: d, done: days.has(d) };
    }),
    doneToday: practices.filter((p) => p.day === today).map((p) => p.skill),
  };
}
