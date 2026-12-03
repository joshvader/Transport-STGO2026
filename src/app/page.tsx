import alaskaGroups from "@/data/alaska-groups.json";
import maipuGroups from "@/data/maipu-groups.json";
import { AlaskaDashboard } from "@/components/AlaskaDashboard";
import { AlaskaGroup, getWeekBadges } from "@/types/alaska";

const ACTIVE_WEEKS = new Set(["S2", "S3", "S4"]);

export default function HomePage() {
  const combined = [
    ...(alaskaGroups as AlaskaGroup[]),
    ...(maipuGroups as AlaskaGroup[]),
  ];
  const groups = combined.filter((g) =>
    getWeekBadges(g.semana).some((w) => ACTIVE_WEEKS.has(w))
  );
  return <AlaskaDashboard initialGroups={groups} />;
}
