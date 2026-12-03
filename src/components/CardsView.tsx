"use client";

import { useState } from "react";
import {
  AlaskaGroup,
  TransportAssignment,
  needsAnyTransport,
} from "@/types/alaska";
import { TourBadge } from "./TourBadge";

interface CardsViewProps {
  groups: AlaskaGroup[];
  assignments: Record<string, TransportAssignment>;
  onAcceptTransport: (codigo: string, driverName: string) => void;
  onRemoveTransport: (codigo: string) => void;
  onSelectGroup: (group: AlaskaGroup) => void;
}

export function CardsView({
  groups,
  assignments,
  onAcceptTransport,
  onRemoveTransport,
  onSelectGroup,
}: CardsViewProps) {
  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white py-14 text-center text-sm text-gray-500">
        No hay grupos que coincidan con este filtro.
      </div>
    );
  }

  const congregations = Array.from(
    new Set(groups.map((g) => g.congregacionAsignada))
  );

  return (
    <div className="space-y-8">
      {congregations.map((cong) => {
        const sectionGroups = groups.filter(
          (g) => g.congregacionAsignada === cong
        );
        const pendingDrivers = sectionGroups.filter(
          (g) => needsAnyTransport(g) && !assignments[g.codigo]
        ).length;

        return (
          <section key={cong} aria-labelledby={`section-${cong}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    cong === "Alaska"
                      ? "bg-indigo-500"
                      : cong === "Maipú"
                      ? "bg-teal-500"
                      : cong === "Lomas Blancas"
                      ? "bg-amber-500"
                      : "bg-sky-500"
                  }`}
                  aria-hidden="true"
                />
                <h2
                  id={`section-${cong}`}
                  className="text-base font-semibold text-gray-900"
                >
                  Congregación {cong}
                </h2>
                <span className="text-xs text-gray-500 tabular-nums">
                  ({sectionGroups.length} grupos)
                </span>
              </div>

              {pendingDrivers > 0 && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200/80 tabular-nums">
                  {pendingDrivers}{" "}
                  {pendingDrivers === 1
                    ? "grupo necesita chofer"
                    : "grupos necesitan chofer"}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {sectionGroups.map((group) => (
                <GroupCard
                  key={`${group.congregacionAsignada}-${group.codigo}`}
                  group={group}
                  assignment={assignments[group.codigo]}
                  onAcceptTransport={onAcceptTransport}
                  onRemoveTransport={onRemoveTransport}
                  onSelectGroup={onSelectGroup}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function GroupCard({
  group,
  assignment,
  onAcceptTransport,
  onRemoveTransport,
  onSelectGroup,
}: {
  group: AlaskaGroup;
  assignment?: TransportAssignment;
  onAcceptTransport: (codigo: string, driverName: string) => void;
  onRemoveTransport: (codigo: string) => void;
  onSelectGroup: (group: AlaskaGroup) => void;
}) {
  const [draftName, setDraftName] = useState(assignment?.driverName ?? "");
  const [isEditing, setIsEditing] = useState(false);

  const requiresTransport = needsAnyTransport(group);
  const cleanPhone = group.capitanTelefono.replace(/[^\d+]/g, "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onAcceptTransport(group.codigo, trimmed);
    setIsEditing(false);
  }

  function handleStartEdit() {
    setDraftName(assignment?.driverName ?? "");
    setIsEditing(true);
  }

  function handleRemove() {
    onRemoveTransport(group.codigo);
    setDraftName("");
    setIsEditing(false);
  }

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition ${
        assignment
          ? "border-emerald-200/90"
          : requiresTransport
          ? "border-amber-200/90"
          : "border-gray-200"
      }`}
    >
      <div>
        {/* Human-first Header: Captain Name + Group Size */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-gray-900">
                {group.capitanNombre}
              </h3>
              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 tabular-nums">
                {group.tamano} {group.tamano === 1 ? "persona" : "personas"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-gray-500">
              {group.disponibilidad} ·{" "}
              <a
                href={`tel:${cleanPhone}`}
                className="font-mono text-gray-700 underline decoration-gray-300 underline-offset-2 hover:text-gray-900"
              >
                {group.capitanTelefono}
              </a>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectGroup(group)}
            className="shrink-0 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            Ver más
          </button>
        </div>

        {/* Clear Transport Status */}
        <div className="mt-3">
          {requiresTransport ? (
            <div className="rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-amber-950 ring-1 ring-inset ring-amber-200/70">
              <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
                Necesita transporte
              </div>
              <p className="mt-1 text-amber-900/80">
                {group.medioLlegada}
                {group.fechaLlegada && group.fechaLlegada !== "N/A"
                  ? ` · ${group.fechaLlegada}`
                  : ""}
                {group.horaLlegada &&
                group.horaLlegada !== "-" &&
                group.horaLlegada !== "N/A"
                  ? ` (${group.horaLlegada})`
                  : ""}
                {group.terminal && group.terminal !== "N/A" && group.terminal !== "-"
                  ? ` · ${group.terminal}`
                  : ""}
              </p>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-md bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-200">
              No requiere transporte
              {group.vieneEnAuto === "Sí" ? " (viene en auto)" : ""}
            </div>
          )}
        </div>

        {/* Tours */}
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-gray-100 bg-gray-50/70 p-2.5 text-xs">
          <div>
            <span className="block text-[11px] font-medium text-gray-500">
              Tour Betel
            </span>
            <div className="mt-1">
              <TourBadge value={group.betel} tour="betel" />
            </div>
          </div>
          <div>
            <span className="block text-[11px] font-medium text-gray-500">
              Tour El Trébol
            </span>
            <div className="mt-1">
              <TourBadge value={group.elTrebol} tour="trebol" />
            </div>
          </div>
        </div>
      </div>

      {/* Clear Single Driver Action */}
      <div className="mt-4 border-t border-gray-100 pt-3">
        {assignment && !isEditing ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-emerald-700">
                Chofer asignado
              </p>
              <p className="truncate text-sm font-semibold text-emerald-950">
                {assignment.driverName}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleStartEdit}
                className="rounded px-2 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                Cambiar
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="rounded px-2 py-1 text-xs font-medium text-gray-500 hover:bg-emerald-100 hover:text-gray-800 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                Quitar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Tu nombre (chofer)..."
              aria-label={`Nombre del chofer para ${group.capitanNombre}`}
              className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none sm:text-xs"
            />
            <button
              type="submit"
              disabled={!draftName.trim()}
              className="shrink-0 rounded-lg bg-gray-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Aceptar
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="shrink-0 rounded-lg border border-gray-200 px-2.5 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancelar
              </button>
            )}
          </form>
        )}
      </div>
    </article>
  );
}
