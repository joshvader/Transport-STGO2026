import { AlaskaGroup, TransportAssignment, getTourStatusKind } from "@/types/alaska";
import { WeekBadge } from "./WeekBadge";

interface TourBoardViewProps {
  groups: AlaskaGroup[];
  assignments: Record<string, TransportAssignment>;
  onSelectGroup: (group: AlaskaGroup) => void;
}

interface SlotBucket {
  label: string;
  kind: "assigned" | "unassigned" | "none";
  items: AlaskaGroup[];
  totalPeople: number;
}

function groupByTourSlot(
  groups: AlaskaGroup[],
  selector: (g: AlaskaGroup) => string
): SlotBucket[] {
  const map = new Map<string, AlaskaGroup[]>();
  for (const g of groups) {
    const raw = selector(g)?.trim() || "—";
    const list = map.get(raw) ?? [];
    list.push(g);
    map.set(raw, list);
  }

  const buckets: SlotBucket[] = [];
  for (const [label, items] of map.entries()) {
    buckets.push({
      label,
      kind: getTourStatusKind(label),
      items,
      totalPeople: items.reduce((acc, item) => acc + item.tamano, 0),
    });
  }

  // Sort: assigned first (by date order in label or alphabetical), then unassigned, then none
  const orderWeight = { assigned: 0, unassigned: 1, none: 2 };
  buckets.sort((a, b) => {
    const w = orderWeight[a.kind] - orderWeight[b.kind];
    if (w !== 0) return w;
    return a.label.localeCompare(b.label, "es", { numeric: true });
  });

  return buckets;
}

export function TourBoardView({
  groups,
  assignments,
  onSelectGroup,
}: TourBoardViewProps) {
  const betelBuckets = groupByTourSlot(groups, (g) => g.betel);
  const trebolBuckets = groupByTourSlot(groups, (g) => g.elTrebol);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <TourColumn
        title="Tour a Betel"
        accentClass="bg-emerald-500"
        badgeClass="bg-emerald-50 text-emerald-800 ring-emerald-200"
        buckets={betelBuckets}
        assignments={assignments}
        onSelectGroup={onSelectGroup}
      />
      <TourColumn
        title="Tour a El Trébol"
        accentClass="bg-sky-500"
        badgeClass="bg-sky-50 text-sky-800 ring-sky-200"
        buckets={trebolBuckets}
        assignments={assignments}
        onSelectGroup={onSelectGroup}
      />
    </div>
  );
}

function TourColumn({
  title,
  accentClass,
  badgeClass,
  buckets,
  assignments,
  onSelectGroup,
}: {
  title: string;
  accentClass: string;
  badgeClass: string;
  buckets: SlotBucket[];
  assignments: Record<string, TransportAssignment>;
  onSelectGroup: (group: AlaskaGroup) => void;
}) {
  const assignedGroupsCount = buckets
    .filter((b) => b.kind === "assigned")
    .reduce((acc, b) => acc + b.items.length, 0);

  return (
    <section className="flex flex-col rounded-xl border border-gray-200 bg-white">
      <header className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${accentClass}`} aria-hidden="true" />
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        </div>
        <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 tabular-nums">
          {assignedGroupsCount} con turno
        </span>
      </header>

      <div className="divide-y divide-gray-100 p-3 space-y-3">
        {buckets.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            No hay grupos para mostrar con los filtros actuales.
          </p>
        ) : (
          buckets.map((bucket) => (
            <div key={bucket.label} className="pt-3 first:pt-0">
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset tabular-nums ${
                    bucket.kind === "assigned"
                      ? badgeClass
                      : bucket.kind === "unassigned"
                      ? "bg-amber-50 text-amber-700 ring-amber-200"
                      : "bg-gray-100 text-gray-500 ring-gray-200"
                  }`}
                >
                  {bucket.label === "—" ? "No asiste (—)" : bucket.label}
                </span>
                <span className="text-xs text-gray-500 tabular-nums">
                  {bucket.items.length} {bucket.items.length === 1 ? "grupo" : "grupos"} ·{" "}
                  {bucket.totalPeople} {bucket.totalPeople === 1 ? "pers." : "pers."}
                </span>
              </div>

              <div className="space-y-2">
                {bucket.items.map((g) => (
                  <button
                    key={g.codigo}
                    type="button"
                    onClick={() => onSelectGroup(g)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-3 text-left transition hover:border-gray-300 hover:bg-gray-50/70 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-medium text-gray-700">
                          {g.codigo}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            g.congregacionAsignada === "Alaska"
                              ? "bg-indigo-50 text-indigo-700"
                              : "bg-teal-50 text-teal-700"
                          }`}
                        >
                          {g.congregacionAsignada}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <WeekBadge semana={g.semana} />
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-700 tabular-nums">
                          {g.tamano} pers.
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-gray-900">
                      Cap. {g.capitanNombre}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {g.congregacionOrigen}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs text-gray-600">
                      {g.integrantes.join(" · ")}
                    </p>
                    {assignments[g.codigo] && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/80">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                        Chofer: {assignments[g.codigo].driverName}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
