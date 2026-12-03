import type { Metadata } from "next";
import alaskaGroups from "@/data/alaska-groups.json";
import { AlaskaDashboard } from "@/components/AlaskaDashboard";
import { AlaskaGroup, getWeekBadges } from "@/types/alaska";

export const metadata: Metadata = {
  title: "Tours Betel & El Trébol · SPC Región 1 (Alaska)",
};

const ACTIVE_WEEKS = new Set(["S2", "S3", "S4"]);

export default function HomePage() {
  const groups = (alaskaGroups as AlaskaGroup[]).filter((g) =>
    getWeekBadges(g.semana).some((w) => ACTIVE_WEEKS.has(w))
  );

  return (
    <AlaskaDashboard
      initialGroups={groups}
      title="SPC Región 1 · Alaska"
      subtitle="Congregación asignada: Alaska · Contacto Región: Abner Epple"
      logoText="AL"
      storageKey="alaska-transport-assignments-v1"
      activePage="alaska"
    />
  );
}
