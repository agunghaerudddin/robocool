import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("user_id");
    const date = searchParams.get("date"); // single date YYYY-MM-DD
    const startDate = searchParams.get("start_date"); // range start YYYY-MM-DD
    const endDate = searchParams.get("end_date"); // range end YYYY-MM-DD
    const limit = parseInt(searchParams.get("limit") || "0", 10);

    const supabase = createSupabaseAdmin();

    let query = supabase
      .from("attendance")
      .select("*, user:users!attendance_user_id_fkey(id, name, email, role)")
      .order("attendance_date", { ascending: false })
      .order("check_in_at", { ascending: false });

    if (userId) {
      query = query.eq("user_id", userId);
    }

    if (date) {
      query = query.eq("attendance_date", date);
    }

    if (startDate) {
      query = query.gte("attendance_date", startDate);
    }

    if (endDate) {
      query = query.lte("attendance_date", endDate);
    }

    if (limit > 0) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Failed to fetch attendance:", error);
      // Fallback query without relation if foreign key name differs
      let fallbackQuery = supabase
        .from("attendance")
        .select("*")
        .order("attendance_date", { ascending: false });

      if (userId) fallbackQuery = fallbackQuery.eq("user_id", userId);
      if (date) fallbackQuery = fallbackQuery.eq("attendance_date", date);
      if (startDate) fallbackQuery = fallbackQuery.gte("attendance_date", startDate);
      if (endDate) fallbackQuery = fallbackQuery.lte("attendance_date", endDate);
      if (limit > 0) fallbackQuery = fallbackQuery.limit(limit);

      const { data: fbData, error: fbError } = await fallbackQuery;
      if (fbError) {
        return NextResponse.json({ error: fbError.message }, { status: 500 });
      }
      return NextResponse.json({ data: fbData });
    }

    return NextResponse.json({ data });
  } catch (err: any) {
    console.error("get-attendance error:", err);
    return NextResponse.json(
      { error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
