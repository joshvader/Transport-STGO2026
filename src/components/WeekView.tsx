import { AlaskaGroup, TransportAssignment, getWeekBadges } from "@/types/alaska";
import { TourBadge } from "./TourBadge";

interface WeekViewProps {
  groups: AlaskaGroup[];
  assignments: Record<string, TransportAssignment>;
  onSelectGroup: (group: AlaskaGroup) => void;
}

const WEEKS = [
  { id: "S2", title: "Semana 2", range: "30 nov – 6 dic" },
  { id: "S3", title: "Semana 3", range: "7 – 13 dic" },
  { id: "S4", title: "Semana 4", range: "14 – 20 dic" },
];

export function WeekView({ groups, assignments, onSelectGroup }: WeekViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {WEEKS.map((week) => {
        const items = groups.filter((g) => getWeekBadges(g.semana).includes(week.id));
        const totalPeople = items.reduce((acc, g) => acc + g.tamano, 0);

        return (
          <section
            key={week.id}
            className="flex flex-col rounded-xl border border-gray-200 bg-white"
          >
            <header className="border-b border-gray-200 bg-gray-50/70 px-4 py-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">
                  {week.title}{" "}
                  <span className="font-normal text-gray-500">({week.id})</span>
                </h2>
                <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-gray-700 ring-1 ring-gray-200 tabular-nums">
                  {items.length} gr · {totalPeople} pers.
                </span>
              </div>
              <p className="mt-0.5 text-xs text-gray-500">{week.range}</p>
            </header>

            <div className="flex-1 space-y-2.5 p-3">
              {items.length === 0 ? (
                <p className="py-6 text-center text-xs text-gray-400">
                  Sin grupos en esta semana
                </p>
              ) : (
                items.map((g) => (
                  <button
                    key={`${week.id}-${g.codigo}`}
                    type="button"
                    onClick={() => onSelectGroup(g)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-3 text-left transition hover:border-gray-300 hover:bg-gray-50/70 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-medium text-gray-600">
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
                      <span className="text-xs font-medium text-gray-600 tabular-nums">
                        {g.tamano} pers.
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {g.capitanNombre}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {g.congregacionOrigen}
                    </p>

                    <div className="mt-2.5 space-y-1.5 border-t border-gray-100 pt-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-gray-500">Betel</span>
                        <TourBadge value={g.betel} tour="betel" />
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-gray-500">El Trébol</span>
                        <TourBadge value={g.elTrebol} tour="trebol" />
                      </div>
                      {assignments[g.codigo] && (
                        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                          <span className="text-gray-500">Chofer</span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/80">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                            {assignments[g.codigo].driverName}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
