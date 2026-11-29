import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createSupabaseAdmin();
    const { data, error } = await supabase
      .from("cash_deposits")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      // If table doesn't exist yet, return empty list gracefully
      console.warn("Could not query cash_deposits:", error.message);
      return NextResponse.json({ cash_deposits: [] });
    }

    return NextResponse.json({ cash_deposits: data || [] });
  } catch (err: any) {
    console.error("Server error getting cash deposits:", err);
    return NextResponse.json({ cash_deposits: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { technician_name, technician_id, total_amount, order_count, received_by, order_ids, notes } = body;

    const supabase = createSupabaseAdmin();
    const nowIso = new Date().toISOString();

    const payload = {
      technician_name,
      technician_id: technician_id || null,
      total_amount: Number(total_amount),
      order_count: Number(order_count || 1),
      received_by: received_by || "Admin",
      notes: notes || null,
      order_ids: order_ids || [],
      created_at: nowIso,
    };

    const { data, error } = await supabase
      .from("cash_deposits")
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.warn("Failed to insert cash_deposits:", error.message);
      return NextResponse.json({ cash_deposit: payload, warning: error.message });
    }

    return NextResponse.json({ cash_deposit: data, message: "Setoran berhasil dicatat" }, { status: 201 });
  } catch (err: any) {
    console.error("Server error recording cash deposit:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
