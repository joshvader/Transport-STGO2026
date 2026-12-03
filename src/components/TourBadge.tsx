import { getTourStatusKind } from "@/types/alaska";

interface TourBadgeProps {
  value: string;
  tour: "betel" | "trebol";
}

export function TourBadge({ value, tour }: TourBadgeProps) {
  const kind = getTourStatusKind(value);

  if (kind === "none") {
    return (
      <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
        —
      </span>
    );
  }

  if (kind === "unassigned") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200/80">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
        Sin turno
      </span>
    );
  }

  const palette =
    tour === "betel"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-200/80"
      : "bg-sky-50 text-sky-800 ring-sky-200/80";

  const dot = tour === "betel" ? "bg-emerald-500" : "bg-sky-500";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap tabular-nums ${palette}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {value}
    </span>
  );
}
