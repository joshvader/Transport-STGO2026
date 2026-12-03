export interface AlaskaGroup {
  codigo: string;
  contactoRegion: string;
  betel: string;
  elTrebol: string;
  tamano: number;
  integrantes: string[];
  congregacionAsignada: string;
  disponibilidad: string;
  semana: string;
  s1: number;
  s2: number;
  s3: number;
  s4: number;
  vieneEnAuto: string;
  cantidadAutos: number;
  alojamientoEspecial: string;
  direccionAlojamiento: string;
  capitanNombre: string;
  capitanTelefono: string;
  medioLlegada: string;
  codigoBusVuelo: string;
  fechaLlegada: string;
  terminal: string;
  horaLlegada: string;
  usaranVehiculo: string | null;
  necesitaTransporteCampana: string;
  necesitaTransporteLlegada: string;
  observaciones: string;
  asamblea20Dic: string;
  ancianosYSm: string;
  congregacionOrigen: string;
  regionOrigen: string;
  hombres: number;
  mujeres: number;
}

export type TourStatusKind = "assigned" | "unassigned" | "none";

export interface TransportAssignment {
  driverName: string;
  acceptedAt: string;
}

export function needsAnyTransport(group: AlaskaGroup): boolean {
  const arrival = group.necesitaTransporteLlegada.trim().toLowerCase();
  const campaign = group.necesitaTransporteCampana.trim().toLowerCase();
  return arrival.startsWith("sí") || campaign.startsWith("sí");
}

export function getTourStatusKind(value: string): TourStatusKind {
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === "—" || normalized === "-") return "none";
  if (normalized.includes("sin turno")) return "unassigned";
  return "assigned";
}

export function getWeekBadges(semana: string): string[] {
  return semana
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
