import type { Metadata } from "next";
import { HomeDashboard } from "@/components/dashboard/home-dashboard";

export const metadata: Metadata = { title: "Studio" };

export default function StudioPage() {
  return <HomeDashboard />;
}
