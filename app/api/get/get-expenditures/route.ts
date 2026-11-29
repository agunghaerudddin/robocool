import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("start_date");
    const endDate = searchParams.get("end_date");
    const categoryId = searchParams.get("category_id");

    const supabase = createSupabaseAdmin();

    let query = supabase
      .from("expenditures")
      .select(`
        *,
        category:expenditure_categories(id, name)
      `)
      .order("date", { ascending: false });

    if (startDate) {
      query = query.gte("date", startDate);
    }
    if (endDate) {
      query = query.lte("date", endDate);
    }
    if (categoryId && categoryId !== "all") {
      query = query.eq("category_id", categoryId);
    }

    const { data, error } = await query;

    if (error) {
      // If table doesn't have category relation, fallback to plain select
      console.warn("Fallback expenditures select:", error.message);
      const fallbackQuery = supabase
        .from("expenditures")
        .select("*")
        .order("date", { ascending: false });
      
      const { data: fallbackData, error: fallbackError } = await fallbackQuery;
      if (fallbackError) {
        console.error("Failed to fetch expenditures:", fallbackError.message);
        return NextResponse.json({ expenditures: [], error: fallbackError.message });
      }
      return NextResponse.json({ expenditures: fallbackData || [] });
    }

    return NextResponse.json({ expenditures: data || [] });
  } catch (err: any) {
    console.error("Server error getting expenditures:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
