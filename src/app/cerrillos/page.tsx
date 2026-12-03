import type { Metadata } from "next";
import cerrillosGroups from "@/data/cerrillos-groups.json";
import { AlaskaDashboard } from "@/components/AlaskaDashboard";
import { AlaskaGroup, getWeekBadges } from "@/types/alaska";

export const metadata: Metadata = {
  title: "Tours Betel & El Trébol · SPC Región 1 (Cerrillos)",
};

const ACTIVE_WEEKS = new Set(["S2", "S3", "S4"]);

export default function CerrillosPage() {
  const groups = (cerrillosGroups as AlaskaGroup[]).filter((g) =>
    getWeekBadges(g.semana).some((w) => ACTIVE_WEEKS.has(w))
  );

  return (
    <AlaskaDashboard
      initialGroups={groups}
      title="SPC Región 1 · Cerrillos"
      subtitle="Congregación asignada: Cerrillos · Contacto Región: Esteban Silva"
      logoText="CE"
      storageKey="cerrillos-transport-assignments-v1"
      activePage="cerrillos"
    />
  );
}
