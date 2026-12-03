import type { Metadata } from "next";
import lomasBlancasGroups from "@/data/lomas-blancas-groups.json";
import { AlaskaDashboard } from "@/components/AlaskaDashboard";
import { AlaskaGroup, getWeekBadges } from "@/types/alaska";

export const metadata: Metadata = {
  title: "Tours Betel & El Trébol · SPC Región 1 (Lomas Blancas)",
};

const ACTIVE_WEEKS = new Set(["S2", "S3", "S4"]);

export default function LomasBlancasPage() {
  const groups = (lomasBlancasGroups as AlaskaGroup[]).filter((g) =>
    getWeekBadges(g.semana).some((w) => ACTIVE_WEEKS.has(w))
  );

  return (
    <AlaskaDashboard
      initialGroups={groups}
      title="SPC Región 1 · Lomas Blancas"
      subtitle="Congregación asignada: Lomas Blancas · Contacto Región: Esteban Silva"
      logoText="LB"
      storageKey="lomas-blancas-transport-assignments-v1"
      activePage="lomas-blancas"
    />
  );
}
