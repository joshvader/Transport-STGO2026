"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlaskaGroup,
  TransportAssignment,
  getWeekBadges,
  needsAnyTransport,
} from "@/types/alaska";
import { TourBadge } from "./TourBadge";
import { WeekBadge } from "./WeekBadge";
import { CardsView } from "./CardsView";
import { TourBoardView } from "./TourBoardView";
import { GroupDetailDialog } from "./GroupDetailDialog";

type ViewMode = "cards" | "board" | "table";
type CongregationFilter = string;
type WeekFilter = "ALL" | "S2" | "S3" | "S4";
type TransportFilter = "ALL" | "PENDING_DRIVER" | "ACCEPTED";
type SortKey =
  | "codigo"
  | "capitanNombre"
  | "semana"
  | "betel"
  | "elTrebol"
  | "tamano"
  | "congregacionOrigen";

const DEFAULT_STORAGE_KEY = "alaska-transport-assignments-v1";

const collator = new Intl.Collator("es", {
  numeric: true,
  sensitivity: "base",
});

const TABS: { id: ViewMode; label: string }[] = [
  { id: "cards", label: "Tarjetas" },
  { id: "board", label: "Horarios Betel y Trébol" },
  { id: "table", label: "Tabla" },
];

export interface AlaskaDashboardProps {
  initialGroups: AlaskaGroup[];
  title?: string;
  subtitle?: string;
  logoText?: string;
  storageKey?: string;
  activePage?:
    | "alaska"
    | "maipu"
    | "lomas-blancas"
    | "cerrillos"
    | "mirador-de-cerrillos";
}

export function AlaskaDashboard({
  initialGroups,
  title = "SPC Región 1 · Alaska",
  subtitle = "Congregación asignada: Alaska · Contacto Región: Abner Epple",
  logoText = "AL",
  storageKey = DEFAULT_STORAGE_KEY,
  activePage = "alaska",
}: AlaskaDashboardProps) {
  const [view, setView] = useState<ViewMode>("cards");
  const [congregationFilter, setCongregationFilter] =
    useState<CongregationFilter>("ALL");
  const [search, setSearch] = useState("");
  const [weekFilter, setWeekFilter] = useState<WeekFilter>("ALL");
  const [transportFilter, setTransportFilter] = useState<TransportFilter>("ALL");
  const [assignments, setAssignments] = useState<Record<string, TransportAssignment>>({});
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<"ascending" | "descending">("ascending");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<AlaskaGroup | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAssignments() {
      try {
        const res = await fetch(
          `/api/assignments?board=${encodeURIComponent(storageKey)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          if (active) {
            const base =
              errData?.error ||
              "No se pudo conectar con la base de datos para cargar los choferes.";
            setErrorMessage(
              errData?.detail ? `${base} (${errData.detail})` : base
            );
          }
          return;
        }
        const data = await res.json();
        if (active && data?.assignments) {
          setAssignments(data.assignments);
          setErrorMessage(null);
        }
      } catch {
        if (active) {
          setErrorMessage(
            "Error de conexión al cargar los choferes desde Neon."
          );
        }
      }
    }

    loadAssignments();
    const intervalId = window.setInterval(loadAssignments, 15000);
    const onFocus = () => loadAssignments();
    window.addEventListener("focus", onFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", onFocus);
    };
  }, [storageKey]);

  async function handleAcceptTransport(codigo: string, driverName: string) {
    const previous = assignments;
    const next = {
      ...assignments,
      [codigo]: {
        driverName,
        acceptedAt: new Date().toISOString(),
      },
    };
    setAssignments(next);
    setErrorMessage(null);
    setStatusMessage(`Transporte aceptado para ${codigo} por ${driverName}`);

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupCode: codigo,
          boardKey: storageKey,
          driverName,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const base =
          errData?.error || "No se pudo guardar el chofer en la base de datos";
        throw new Error(errData?.detail ? `${base} (${errData.detail})` : base);
      }
    } catch (err) {
      setAssignments(previous);
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo guardar el chofer en la base de datos";
      setErrorMessage(msg);
      setStatusMessage(`Error al guardar chofer para ${codigo}`);
    }
  }

  async function handleRemoveTransport(codigo: string) {
    const previous = assignments;
    const next = { ...assignments };
    delete next[codigo];
    setAssignments(next);
    setErrorMessage(null);
    setStatusMessage(`Asignación de chofer quitada para ${codigo}`);

    try {
      const res = await fetch("/api/assignments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupCode: codigo }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const base =
          errData?.error ||
          "No se pudo quitar la asignación en la base de datos";
        throw new Error(errData?.detail ? `${base} (${errData.detail})` : base);
      }
    } catch (err) {
      setAssignments(previous);
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo quitar la asignación en la base de datos";
      setErrorMessage(msg);
      setStatusMessage(`Error al quitar chofer para ${codigo}`);
    }
  }

  const tabRefs = useRef<Record<ViewMode, HTMLButtonElement | null>>({
    cards: null,
    board: null,
    table: null,
  });

  const congregationOptions = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of initialGroups) {
      map.set(
        g.congregacionAsignada,
        (map.get(g.congregacionAsignada) ?? 0) + 1
      );
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [initialGroups]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialGroups.filter((g) => {
      if (
        congregationFilter !== "ALL" &&
        g.congregacionAsignada !== congregationFilter
      ) {
        return false;
      }
      if (weekFilter !== "ALL" && !getWeekBadges(g.semana).includes(weekFilter)) {
        return false;
      }
      if (transportFilter === "ACCEPTED" && !assignments[g.codigo]) {
        return false;
      }
      if (
        transportFilter === "PENDING_DRIVER" &&
        (!needsAnyTransport(g) || Boolean(assignments[g.codigo]))
      ) {
        return false;
      }
      if (!q) return true;
      const driver = assignments[g.codigo]?.driverName ?? "";
      const haystack = [
        g.codigo,
        g.congregacionAsignada,
        g.capitanNombre,
        g.congregacionOrigen,
        g.regionOrigen,
        g.betel,
        g.elTrebol,
        driver,
        g.integrantes.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    initialGroups,
    congregationFilter,
    search,
    weekFilter,
    transportFilter,
    assignments,
  ]);

  const sortedGroups = useMemo(() => {
    if (!sortKey) return filteredGroups;
    const factor = sortDir === "ascending" ? 1 : -1;
    return [...filteredGroups].sort((a, b) => {
      if (sortKey === "tamano") {
        return factor * (a.tamano - b.tamano);
      }
      return factor * collator.compare(String(a[sortKey]), String(b[sortKey]));
    });
  }, [filteredGroups, sortKey, sortDir]);

  const stats = useMemo(() => {
    const pendingDrivers = initialGroups.filter(
      (g) => needsAnyTransport(g) && !assignments[g.codigo]
    ).length;
    const driversAssigned = initialGroups.filter(
      (g) => Boolean(assignments[g.codigo])
    ).length;
    return { pendingDrivers, driversAssigned };
  }, [initialGroups, assignments]);

  function handleSort(key: SortKey, label: string) {
    const nextDir: "ascending" | "descending" =
      sortKey === key && sortDir === "ascending" ? "descending" : "ascending";
    setSortKey(key);
    setSortDir(nextDir);
    const dirLabel = nextDir === "ascending" ? "ascendente" : "descendente";
    setStatusMessage(
      `Ordenado por ${label}, ${dirLabel}, ${filteredGroups.length} filas`
    );
  }

  function handleTabKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const nextIdx =
      e.key === "ArrowRight"
        ? (idx + 1) % TABS.length
        : (idx - 1 + TABS.length) % TABS.length;
    const nextTab = TABS[nextIdx];
    setView(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col px-4 py-5 sm:px-6">
      {/* Top Bar */}
      <header className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gray-900 text-xs font-semibold text-white">
              {logoText}
            </span>
            <h1 className="text-lg font-semibold tracking-tight text-gray-900">
              {title}
            </h1>
            <nav
              aria-label="Cambiar tablero de congregación"
              className="inline-flex flex-wrap items-center gap-0.5 rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs"
            >
              <Link
                href="/"
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  activePage === "alaska"
                    ? "bg-white text-gray-900 shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Alaska
              </Link>
              <Link
                href="/maipu"
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  activePage === "maipu"
                    ? "bg-white text-gray-900 shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Maipú
              </Link>
              <Link
                href="/lomas-blancas"
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  activePage === "lomas-blancas"
                    ? "bg-white text-gray-900 shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Lomas Blancas
              </Link>
              <Link
                href="/cerrillos"
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  activePage === "cerrillos"
                    ? "bg-white text-gray-900 shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Cerrillos
              </Link>
              <Link
                href="/mirador-de-cerrillos"
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  activePage === "mirador-de-cerrillos"
                    ? "bg-white text-gray-900 shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Mirador de Cerrillos
              </Link>
            </nav>
          </div>
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
        </div>

        {/* Compact KPIs */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <StatPill label="Grupos" value={filteredGroups.length} />
          <StatPill
            label="Faltan choferes"
            value={stats.pendingDrivers}
            tone="amber"
          />
          <StatPill
            label="Con chofer"
            value={stats.driversAssigned}
            tone="emerald"
          />
        </div>
      </header>

      {/* Congregation Filter + View Tabs + Toolbar */}
      <div className="mt-3 flex flex-col gap-3 border-b border-gray-200 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* View Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Vistas del tablero"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {TABS.map((tab, idx) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={view === tab.id}
                tabIndex={view === tab.id ? 0 : -1}
                onClick={() => setView(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="whitespace-nowrap px-3 py-2 text-sm text-gray-600 transition hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Congregation Segmented Control (only when 2+ congregations) */}
          {congregationOptions.length > 1 && (
            <div
              role="group"
              aria-label="Filtrar por congregación asignada"
              className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => setCongregationFilter("ALL")}
                aria-pressed={congregationFilter === "ALL"}
                className={`rounded-md px-2.5 py-1 font-medium transition tabular-nums ${
                  congregationFilter === "ALL"
                    ? "bg-white text-gray-900 shadow-xs ring-1 ring-gray-200/80"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Todas ({initialGroups.length})
              </button>
              {congregationOptions.map((opt) => {
                const active = congregationFilter === opt.name;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => setCongregationFilter(opt.name)}
                    aria-pressed={active}
                    className={`rounded-md px-2.5 py-1 font-medium transition tabular-nums ${
                      active
                        ? "bg-white text-gray-900 shadow-xs ring-1 ring-gray-200/80"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {opt.name} ({opt.count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Search & 1-Click Filter Chips */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: "Todos" },
                {
                  id: "PENDING_DRIVER",
                  label: `Necesitan chofer (${stats.pendingDrivers})`,
                },
                {
                  id: "ACCEPTED",
                  label: `Con chofer (${stats.driversAssigned})`,
                },
              ] as const
            ).map((chip) => {
              const active = transportFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setTransportFilter(chip.id)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition tabular-nums ${
                    active
                      ? "bg-gray-900 text-white"
                      : "bg-white text-gray-700 ring-1 ring-inset ring-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}

            <span className="mx-1 hidden h-4 w-px bg-gray-200 sm:inline-block" />

            {(
              [
                { id: "ALL", label: "Todas las fechas" },
                { id: "S2", label: "30 nov–6 dic" },
                { id: "S3", label: "7–13 dic" },
                { id: "S4", label: "14–20 dic" },
              ] as const
            ).map((w) => {
              const active = weekFilter === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWeekFilter(w.id)}
                  aria-pressed={active}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? "bg-gray-200 text-gray-900"
                      : "bg-white text-gray-600 ring-1 ring-inset ring-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, congregación o tour..."
              aria-label="Buscar grupo, capitán o integrante"
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none sm:text-xs"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mt-4 flex-1">
        <div role="status" className="sr-status">
          {statusMessage}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="rounded px-2 py-0.5 font-medium text-red-900 hover:bg-red-100"
            >
              Cerrar
            </button>
          </div>
        )}

        {view === "cards" && (
          <div role="tabpanel" id="panel-cards" aria-labelledby="tab-cards">
            <CardsView
              groups={sortedGroups}
              assignments={assignments}
              onAcceptTransport={handleAcceptTransport}
              onRemoveTransport={handleRemoveTransport}
              onSelectGroup={setSelectedGroup}
            />
          </div>
        )}

        {view === "table" && (
          <div
            role="tabpanel"
            id="panel-table"
            aria-labelledby="tab-table"
          >
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="alaska-table-caption"
              className="table-wrapper"
            >
              <table id="alaska-table" className="airtable-grid">
                <caption id="alaska-table-caption" className="sr-status">
                  Listado de grupos invitados de Alaska Región 1 y sus turnos de Tour a Betel y El Trébol
                </caption>
                <thead>
                  <tr>
                    <SortableHeader
                      label="Código"
                      sortKey="codigo"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="Capitán"
                      sortKey="capitanNombre"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="Semana"
                      sortKey="semana"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="Tour Betel"
                      sortKey="betel"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="Tour El Trébol"
                      sortKey="elTrebol"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                    <SortableHeader
                      label="Pers."
                      sortKey="tamano"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                    <th scope="col">Integrantes</th>
                    <SortableHeader
                      label="Congregación de Origen"
                      sortKey="congregacionOrigen"
                      activeKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                    <th scope="col">Llegada &amp; Transporte</th>
                    <th scope="col">Chofer</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedGroups.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-sm text-gray-500">
                        No se encontraron grupos con los filtros aplicados.
                      </td>
                    </tr>
                  ) : (
                    sortedGroups.map((g) => (
                      <tr
                        key={g.codigo}
                        onClick={() => setSelectedGroup(g)}
                        className="cursor-pointer transition-colors"
                      >
                        <th scope="row" className="whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedGroup(g);
                            }}
                            className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs font-medium text-gray-800 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-blue-600"
                          >
                            {g.codigo}
                          </button>
                        </th>
                        <td className="whitespace-nowrap">
                          <div className="font-medium text-gray-900">
                            {g.capitanNombre}
                          </div>
                          <div className="font-mono text-[11px] text-gray-500 tabular-nums">
                            {g.capitanTelefono}
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          <WeekBadge semana={g.semana} />
                        </td>
                        <td className="whitespace-nowrap">
                          <TourBadge value={g.betel} tour="betel" />
                        </td>
                        <td className="whitespace-nowrap">
                          <TourBadge value={g.elTrebol} tour="trebol" />
                        </td>
                        <td className="whitespace-nowrap text-center tabular-nums">
                          <span className="font-semibold text-gray-900">
                            {g.tamano}
                          </span>
                          <span className="block text-[11px] text-gray-400">
                            {g.hombres}H · {g.mujeres}M
                          </span>
                        </td>
                        <td className="min-w-[230px] max-w-[280px]">
                          <ul className="space-y-0.5 text-xs text-gray-700">
                            {g.integrantes.map((person, i) => (
                              <li key={i} className="truncate" title={person}>
                                {person}
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td className="min-w-[180px] max-w-[240px]">
                          <div className="truncate text-xs font-medium text-gray-800" title={g.congregacionOrigen}>
                            {g.congregacionOrigen}
                          </div>
                          <div className="truncate text-[11px] text-gray-500" title={g.regionOrigen}>
                            {g.regionOrigen.replace(/\s+/g, " ")}
                          </div>
                        </td>
                        <td className="min-w-[190px] whitespace-nowrap text-xs text-gray-700">
                          <div>
                            <span className="font-medium">{g.medioLlegada}</span>
                            {g.fechaLlegada && g.fechaLlegada !== "N/A" && (
                              <span className="text-gray-500 tabular-nums">
                                {" "}
                                · {g.fechaLlegada}
                                {g.horaLlegada && g.horaLlegada !== "-" && g.horaLlegada !== "N/A"
                                  ? ` ${g.horaLlegada}`
                                  : ""}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-gray-500">
                            Transp. campaña: {g.necesitaTransporteCampana}
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          {assignments[g.codigo] ? (
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/80">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                              {assignments[g.codigo].driverName}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">Sin asignar</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Haz clic en cualquier fila para ver el detalle completo del grupo, alojamiento y observaciones.
            </p>
          </div>
        )}

        {view === "board" && (
          <div role="tabpanel" id="panel-board" aria-labelledby="tab-board">
            <TourBoardView
              groups={sortedGroups}
              assignments={assignments}
              onSelectGroup={setSelectedGroup}
            />
          </div>
        )}
      </main>

      <GroupDetailDialog
        group={selectedGroup}
        assignment={selectedGroup ? assignments[selectedGroup.codigo] : undefined}
        onClose={() => setSelectedGroup(null)}
      />
    </div>
  );
}

function SortableHeader({
  label,
  sortKey,
  activeKey,
  sortDir,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey | null;
  sortDir: "ascending" | "descending";
  onSort: (key: SortKey, label: string) => void;
}) {
  const isSorted = activeKey === sortKey;
  return (
    <th
      scope="col"
      aria-sort={isSorted ? sortDir : undefined}
      data-type={sortKey === "tamano" ? "number" : "text"}
    >
      <button
        type="button"
        aria-description="Ordenable"
        onClick={() => onSort(sortKey, label)}
      >
        <span>{label}</span>
        <span className="sort-indicator" aria-hidden="true">
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2.5v7M3 5.5 6 2.5l3 3" />
          </svg>
        </span>
      </button>
    </th>
  );
}

function StatPill({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number;
  tone?: "neutral" | "emerald" | "sky" | "amber";
}) {
  const styles =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-200/80"
      : tone === "sky"
      ? "bg-sky-50 text-sky-800 ring-sky-200/80"
      : tone === "amber"
      ? "bg-amber-50 text-amber-800 ring-amber-200/80"
      : "bg-white text-gray-800 ring-gray-200";

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 ring-1 ring-inset tabular-nums ${styles}`}
    >
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
