export const DIMENSIONS = [
  { key: "output_quality", label: "Output Quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
];

export const SCALE = {
  1: "Well below expectations",
  2: "Below expectations",
  3: "Meets expectations",
  4: "Exceeds expectations",
  5: "Outstanding",
};

export function monthLabel(month) {
  // month is "YYYY-MM-01"
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
}

export function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

export function recentMonths(count = 6) {
  const d = new Date();
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-01`);
  }
  return out;
}

export function average(r) {
  return Math.round(((r.output_quality + r.attendance + r.teamwork) / 3) * 10) / 10;
}
