import type { Metadata } from "next";
import miradorGroups from "@/data/mirador-cerrillos-groups.json";
import { AlaskaDashboard } from "@/components/AlaskaDashboard";
import { AlaskaGroup, getWeekBadges } from "@/types/alaska";

export const metadata: Metadata = {
  title: "Tours Betel & El Trébol · SPC Región 1 (Mirador de Cerrillos)",
};

const ACTIVE_WEEKS = new Set(["S2", "S3", "S4"]);

export default function MiradorDeCerrillosPage() {
  const groups = (miradorGroups as AlaskaGroup[]).filter((g) =>
    getWeekBadges(g.semana).some((w) => ACTIVE_WEEKS.has(w))
  );

  return (
    <AlaskaDashboard
      initialGroups={groups}
      title="SPC Región 1 · Mirador de Cerrillos"
      subtitle="Congregación asignada: Mirador de Cerrillos · Contacto Región: Esteban Silva"
      logoText="MC"
      storageKey="mirador-cerrillos-transport-assignments-v1"
      activePage="mirador-de-cerrillos"
    />
  );
}
