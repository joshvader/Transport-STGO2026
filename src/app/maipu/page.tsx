import type { Metadata } from "next";
import maipuGroups from "@/data/maipu-groups.json";
import { AlaskaDashboard } from "@/components/AlaskaDashboard";
import { AlaskaGroup, getWeekBadges } from "@/types/alaska";

export const metadata: Metadata = {
  title: "Tours Betel & El Trébol · SPC Región 1 (Maipú)",
};

const ACTIVE_WEEKS = new Set(["S2", "S3", "S4"]);

export default function MaipuPage() {
  const groups = (maipuGroups as AlaskaGroup[]).filter((g) =>
    getWeekBadges(g.semana).some((w) => ACTIVE_WEEKS.has(w))
  );

  return (
    <AlaskaDashboard
      initialGroups={groups}
      title="SPC Región 1 · Maipú"
      subtitle="Congregación asignada: Maipú · Contacto Región: Abner Epple"
      logoText="MA"
      storageKey="maipu-transport-assignments-v1"
      activePage="maipu"
    />
  );
}
