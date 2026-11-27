import DashboardClient from "@/components/DashboardClient";
import { getDashboardData } from "@/lib/dashboardData";

export const dynamic = "force-dynamic";

export default async function Page() {
  const initialData = await getDashboardData({
    year: "all",
    mall: "all",
    category: "all",
    gender: "all",
    payment: "all",
  });
  return <DashboardClient initialData={initialData} />;
}
