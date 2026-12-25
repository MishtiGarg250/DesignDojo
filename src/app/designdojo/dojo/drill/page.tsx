import type { Metadata } from "next";
import { CLASS_DRILLS } from "@/domain/dojo/drills-data";
import { DrillClient } from "@/components/dojo/drill-client";

export const metadata: Metadata = {
  title: "Parking Lot Class-Design Drill",
};

export default function DrillPage() {
  const drill = CLASS_DRILLS[0];
  if (!drill) return null;
  return <DrillClient drill={drill} />;
}
