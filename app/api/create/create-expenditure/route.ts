import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, description, amount, date, category_id, receipt_url, payment_method } = body;

    if (!title || !amount) {
      return NextResponse.json(
        { error: "Judul/keterangan dan jumlah nominal wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const expDate = date || nowIso.split("T")[0];

    const payload: Record<string, any> = {
      title: String(title).trim(),
      amount: Number(amount),
      date: expDate,
      created_at: nowIso,
    };

    if (description) payload.description = String(description).trim();
    if (category_id) payload.category_id = category_id;
    if (receipt_url) payload.receipt_url = receipt_url;
    if (payment_method) payload.payment_method = payment_method;

    const { data, error } = await supabase
      .from("expenditures")
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error("Failed to insert expenditure:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ expenditure: data, message: "Pengeluaran berhasil ditambahkan" }, { status: 201 });
  } catch (err: any) {
    console.error("Server error creating expenditure:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID pengeluaran diperlukan" }, { status: 400 });
    }

    const supabase = createSupabaseAdmin();
    const { error } = await supabase.from("expenditures").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Pengeluaran berhasil dihapus" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
