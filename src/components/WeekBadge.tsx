import { getWeekBadges } from "@/types/alaska";

const WEEK_STYLES: Record<string, string> = {
  S1: "bg-violet-50 text-violet-700 ring-violet-200/80",
  S2: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
  S3: "bg-teal-50 text-teal-700 ring-teal-200/80",
  S4: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

export function WeekBadge({ semana }: { semana: string }) {
  const weeks = getWeekBadges(semana);
  return (
    <div className="flex flex-wrap gap-1">
      {weeks.map((w) => (
        <span
          key={w}
          className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
            WEEK_STYLES[w] ?? "bg-gray-100 text-gray-700 ring-gray-200"
          }`}
        >
          {w}
        </span>
      ))}
    </div>
  );
}
