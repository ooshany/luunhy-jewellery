
import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "../../../../../utils/supabase/server";

export const runtime = "nodejs";

const supabaseAdmin = createSupabaseClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function GET() {
  try {
    // Verify the logged-in user
    const supabase = await createServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in to continue." },
        { status: 401 }
      );
    }

    // Verify administrator email
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (!adminEmail) {
      return NextResponse.json(
        { error: "Administrator configuration is missing." },
        { status: 500 }
      );
    }

    if (user.email?.trim().toLowerCase() !== adminEmail) {
      return NextResponse.json(
        { error: "You are not authorized to access this resource." },
        { status: 403 }
      );
    }

    // Retrieve all orders using the server-side admin client
    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id, order_number, customer_name, email, phone, total, payment_status, order_status, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Admin orders error:", error.message);

      return NextResponse.json(
        { error: "Unable to retrieve orders." },
        { status: 500 }
      );
    }

    return NextResponse.json({ orders: orders ?? [] });
  } catch (error) {
    console.error("Admin API error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

