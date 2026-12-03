"use client";

import { useEffect, useRef } from "react";
import { AlaskaGroup, TransportAssignment } from "@/types/alaska";
import { TourBadge } from "./TourBadge";
import { WeekBadge } from "./WeekBadge";

interface GroupDetailDialogProps {
  group: AlaskaGroup | null;
  assignment?: TransportAssignment;
  onClose: () => void;
}

export function GroupDetailDialog({
  group,
  assignment,
  onClose,
}: GroupDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (group && !dialog.open) {
      dialog.showModal();
    } else if (!group && dialog.open) {
      dialog.close();
    }
  }, [group]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Fallback for browsers without <dialog closedby="any"> support
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const handleBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (isDialogContent) return;
        dialog.close();
      };
      dialog.addEventListener("click", handleBackdropClick);
      return () => dialog.removeEventListener("click", handleBackdropClick);
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="record-dialog-title"
      onClose={onClose}
      className="record-dialog m-auto max-h-[88vh] w-[min(680px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-200 bg-white p-0 text-gray-900 shadow-xl"
    >
      {group && (
        <div className="flex max-h-[88vh] flex-col">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-gray-200 bg-gray-50/70 px-6 py-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-gray-200/70 px-2 py-0.5 font-mono text-xs font-medium text-gray-800">
                  {group.codigo}
                </span>
                <WeekBadge semana={group.semana} />
                <span className="text-xs text-gray-500">{group.disponibilidad}</span>
              </div>
              <h2
                id="record-dialog-title"
                className="mt-1.5 text-lg font-semibold text-gray-900"
              >
                Grupo de {group.capitanNombre}
              </h2>
              <p className="text-xs text-gray-500">
                {group.congregacionOrigen} · {group.regionOrigen.replace(/\s+/g, " ")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Cerrar detalle del grupo"
              className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              Cerrar
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto px-6 py-5 space-y-5 text-sm">
            {/* Tours highlight */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
                  Tour a Betel
                </p>
                <div className="mt-2">
                  <TourBadge value={group.betel} tour="betel" />
                </div>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500">
                  Tour a El Trébol
                </p>
                <div className="mt-2">
                  <TourBadge value={group.elTrebol} tour="trebol" />
                </div>
              </div>
            </section>

            {assignment && (
              <section className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-700">
                  Transporte aceptado
                </p>
                <p className="mt-0.5 text-sm font-semibold text-emerald-950">
                  Chofer asignado: {assignment.driverName}
                </p>
              </section>
            )}

            {/* Integrantes */}
            <section>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Integrantes ({group.tamano})
                </h3>
                <span className="text-xs text-gray-500 tabular-nums">
                  {group.hombres}H · {group.mujeres}M
                </span>
              </div>
              <ul className="mt-2 divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
                {group.integrantes.map((person, idx) => (
                  <li key={idx} className="px-3.5 py-2 text-sm text-gray-800">
                    {person}
                  </li>
                ))}
              </ul>
            </section>

            {/* Metadata grid */}
            <section className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
              <DetailItem label="Capitán" value={group.capitanNombre} />
              <DetailItem label="Teléfono capitán" value={group.capitanTelefono} mono />
              <DetailItem
                label="Llegada"
                value={`${group.medioLlegada} · ${group.fechaLlegada} ${
                  group.horaLlegada && group.horaLlegada !== "-" ? `(${group.horaLlegada})` : ""
                }`}
              />
              <DetailItem
                label="Terminal / Vuelo / Bus"
                value={`${group.terminal} · ${group.codigoBusVuelo}`}
              />
              <DetailItem
                label="Transporte llegada / campaña"
                value={`Llegada: ${group.necesitaTransporteLlegada} · Campaña: ${group.necesitaTransporteCampana}`}
              />
              <DetailItem
                label="Alojamiento especial"
                value={group.alojamientoEspecial}
              />
              <div className="sm:col-span-2">
                <DetailItem
                  label="Dirección de alojamiento"
                  value={group.direccionAlojamiento}
                />
              </div>
              <div className="sm:col-span-2">
                <DetailItem
                  label="Ancianos y siervos ministeriales"
                  value={group.ancianosYSm}
                />
              </div>
              {group.observaciones && (
                <div className="sm:col-span-2">
                  <p className="text-xs font-medium text-gray-500">Observaciones</p>
                  <p className="mt-1 whitespace-pre-line rounded-lg border border-gray-200 bg-gray-50/70 p-3 text-xs leading-relaxed text-gray-700">
                    {group.observaciones}
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </dialog>
  );
}

function DetailItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p
        className={`mt-0.5 whitespace-pre-line text-sm text-gray-900 ${
          mono ? "font-mono tabular-nums" : ""
        }`}
      >
        {value || "—"}
      </p>
    </div>
  );
}
