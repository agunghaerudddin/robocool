import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from("expenditure_categories")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.warn("Could not fetch expenditure_categories from DB:", error.message);
      // Fallback default categories if table is empty or missing
      const defaultCategories = [
        { id: 1, name: "Operasional", description: "Bahan bakar, parkir, konsumsi" },
        { id: 2, name: "Alat & Perlengkapan", description: "Tangga, pompa, manifold" },
        { id: 3, name: "Gaji & Upah", description: "Gaji karyawan kantor / harian" },
        { id: 4, name: "Sewa & Utilitas", description: "Listrik, air, internet kantor" },
        { id: 5, name: "Pemasaran", description: "Iklan, brosur, promosi" },
        { id: 6, name: "Lain-lain", description: "Pengeluaran tak terduga" },
      ];
      return NextResponse.json(defaultCategories);
    }

    if (!data || data.length === 0) {
      const defaultCategories = [
        { id: 1, name: "Operasional", description: "Bahan bakar, parkir, konsumsi" },
        { id: 2, name: "Alat & Perlengkapan", description: "Tangga, pompa, manifold" },
        { id: 3, name: "Gaji & Upah", description: "Gaji karyawan kantor / harian" },
        { id: 4, name: "Sewa & Utilitas", description: "Listrik, air, internet kantor" },
        { id: 5, name: "Pemasaran", description: "Iklan, brosur, promosi" },
        { id: 6, name: "Lain-lain", description: "Pengeluaran tak terduga" },
      ];
      return NextResponse.json(defaultCategories);
    }

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("Server error getting expenditure categories:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
