"use client";

import { useState } from "react";
import {
  AlaskaGroup,
  TransportAssignment,
  needsAnyTransport,
} from "@/types/alaska";
import { TourBadge } from "./TourBadge";
import { WeekBadge } from "./WeekBadge";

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
      <div className="rounded-xl border border-gray-200 bg-white py-12 text-center text-sm text-gray-500">
        No se encontraron grupos con los filtros aplicados.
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
        const totalPeople = sectionGroups.reduce((acc, g) => acc + g.tamano, 0);

        return (
          <section key={cong} aria-labelledby={`section-${cong}`}>
            <div className="mb-3 flex items-center justify-between border-b border-gray-200 pb-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    cong === "Alaska" ? "bg-indigo-500" : "bg-teal-500"
                  }`}
                  aria-hidden="true"
                />
                <h2
                  id={`section-${cong}`}
                  className="text-sm font-semibold text-gray-900"
                >
                  Congregación {cong}
                </h2>
              </div>
              <span className="text-xs font-medium text-gray-500 tabular-nums">
                {sectionGroups.length} grupos · {totalPeople} invitados
              </span>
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
    <article className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 transition hover:border-gray-300">
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs font-medium text-gray-800">
              {group.codigo}
            </span>
            <WeekBadge semana={group.semana} />
            <span className="rounded-md bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-200 tabular-nums">
              {group.tamano} pers.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectGroup(group)}
            className="shrink-0 rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            Ver detalle
          </button>
        </div>

        {/* Captain & Origin */}
        <div className="mt-3">
          <h2 className="text-sm font-semibold text-gray-900">
            Cap. {group.capitanNombre}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            <span className="font-mono tabular-nums">{group.capitanTelefono}</span> ·{" "}
            {group.congregacionOrigen}
          </p>
        </div>

        {/* Tours */}
        <div className="mt-3.5 space-y-2 rounded-lg border border-gray-100 bg-gray-50/70 p-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-gray-500">Tour Betel</span>
            <TourBadge value={group.betel} tour="betel" />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-gray-500">Tour El Trébol</span>
            <TourBadge value={group.elTrebol} tour="trebol" />
          </div>
        </div>

        {/* Transport & Arrival */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${
              requiresTransport
                ? "bg-orange-50 text-orange-800 ring-orange-200/80"
                : "bg-gray-50 text-gray-600 ring-gray-200"
            }`}
          >
            {requiresTransport ? "Requiere transporte" : "Sin req. transporte"}
          </span>
          <span className="text-gray-500">
            {group.medioLlegada}
            {group.fechaLlegada && group.fechaLlegada !== "N/A"
              ? ` · ${group.fechaLlegada}`
              : ""}
            {group.horaLlegada &&
            group.horaLlegada !== "-" &&
            group.horaLlegada !== "N/A"
              ? ` ${group.horaLlegada}`
              : ""}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-gray-500">
          Llegada: <strong className="font-medium text-gray-700">{group.necesitaTransporteLlegada}</strong> · Campaña:{" "}
          <strong className="font-medium text-gray-700">{group.necesitaTransporteCampana}</strong>
        </p>
      </div>

      {/* Driver Assignment / Accept Transport */}
      <div className="mt-4 border-t border-gray-100 pt-3">
        {assignment && !isEditing ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-700">
                Transporte aceptado
              </p>
              <p className="truncate text-sm font-semibold text-emerald-950">
                Chofer: {assignment.driverName}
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
              placeholder="Nombre del chofer..."
              aria-label={`Nombre del chofer para ${group.codigo}`}
              className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draftName.trim()}
              className="shrink-0 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Aceptar transporte
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="shrink-0 rounded-lg border border-gray-200 px-2 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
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
