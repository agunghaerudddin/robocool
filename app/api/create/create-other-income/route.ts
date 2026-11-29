import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("start_date");
    const endDate = searchParams.get("end_date");

    const supabase = createSupabaseAdmin();
    let query = supabase
      .from("other_incomes")
      .select("*")
      .order("date", { ascending: false });

    if (startDate) query = query.gte("date", startDate);
    if (endDate) query = query.lte("date", endDate);

    const { data, error } = await query;

    if (error) {
      console.warn("Could not query other_incomes:", error.message);
      return NextResponse.json({ other_incomes: [] });
    }

    return NextResponse.json({ other_incomes: data || [] });
  } catch (err: any) {
    console.error("Server error getting other incomes:", err);
    return NextResponse.json({ other_incomes: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, description, amount, date, source } = body;

    if (!title || !amount) {
      return NextResponse.json(
        { error: "Keterangan dan nominal pendapatan wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const incomeDate = date || nowIso.split("T")[0];

    const payload: Record<string, any> = {
      title: String(title).trim(),
      amount: Number(amount),
      date: incomeDate,
      created_at: nowIso,
    };
    if (description) payload.description = String(description).trim();
    if (source) payload.source = String(source).trim();

    const { data, error } = await supabase
      .from("other_incomes")
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error("Failed to insert other income:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ other_income: data, message: "Pendapatan lainnya berhasil disimpan" }, { status: 201 });
  } catch (err: any) {
    console.error("Server error creating other income:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID pendapatan diperlukan" }, { status: 400 });
    }

    const supabase = createSupabaseAdmin();
    const { error } = await supabase.from("other_incomes").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Pendapatan lainnya berhasil dihapus" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
