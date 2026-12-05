
import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "../../../../../../utils/supabase/server";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Check logged-in user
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

    // Check administrator permission
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (
      !adminEmail ||
      user.email?.trim().toLowerCase() !== adminEmail
    ) {
      return NextResponse.json(
        { error: "You are not authorized." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    if (body.action !== "verify_payment") {
      return NextResponse.json(
        { error: "Invalid action." },
        { status: 400 }
      );
    }

    // Retrieve the order
    const { data: order, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("id, payment_status, order_status")
      .eq("id", id)
      .single();

    if (fetchError || !order) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 }
      );
    }

    if (order.payment_status?.toLowerCase() === "verified") {
      return NextResponse.json(
        { error: "This payment has already been verified." },
        { status: 409 }
      );
    }

    if (order.payment_status?.toLowerCase() !== "pending") {
      return NextResponse.json(
        { error: "This order cannot be verified." },
        { status: 400 }
      );
    }

    // Verify payment and begin processing
    const { data: updatedOrder, error: updateError } =
      await supabaseAdmin
        .from("orders")
        .update({
          payment_status: "Verified",
          order_status: "Processing",
        })
        .eq("id", id)
        .eq("payment_status", "Pending")
        .select("id, order_number, payment_status, order_status")
        .single();

    if (updateError || !updatedOrder) {
      console.error("Payment verification error:", updateError?.message);

      return NextResponse.json(
        { error: "Unable to verify this payment." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Payment verified successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Admin payment API error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
