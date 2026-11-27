import { NextRequest, NextResponse } from "next/server";
import { getDashboardData } from "@/lib/dashboardData";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const data = await getDashboardData({
      year: sp.get("year") || "all",
      mall: sp.get("mall") || "all",
      category: sp.get("category") || "all",
      gender: sp.get("gender") || "all",
      payment: sp.get("payment") || "all",
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error("Dashboard query error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data analitik dari repositori transaksi." },
      { status: 500 }
    );
  }
}
