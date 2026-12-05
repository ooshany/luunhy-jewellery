
import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "../../../../utils/supabase/server";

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

export async function POST(request: NextRequest) {
  try {
    // 1. Verify the logged-in customer
    const supabase = await createServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in before placing an order." },
        { status: 401 }
      );
    }

    if (!user.email) {
      return NextResponse.json(
        { error: "Your account email address is unavailable." },
        { status: 400 }
      );
    }

    // 2. Read checkout details
    const body = await request.json();

    const {
      customer_name,
      phone,
      delivery_address,
      city,
      postal_code,
      items,
    } = body;

    // 3. Validate customer details
    if (
      typeof customer_name !== "string" ||
      !customer_name.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof delivery_address !== "string" ||
      !delivery_address.trim() ||
      typeof city !== "string" ||
      !city.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Please complete all required customer and delivery details.",
        },
        { status: 400 }
      );
    }

    // 4. Validate cart items
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const validItems = items.map((item) => ({
      id: item.id,
      quantity: Number(item.quantity),
    }));

    const invalidItem = validItems.some(
      (item) =>
        typeof item.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          item.id
        ) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
    );

    if (invalidItem) {
      return NextResponse.json(
        { error: "Invalid product or quantity in your cart." },
        { status: 400 }
      );
    }

    // 5. Create purchase request using verified customer ID
    const { data, error } = await supabaseAdmin.rpc(
      "create_purchase_request",
      {
        p_customer_name: customer_name.trim(),
        p_email: user.email,
        p_phone: phone.trim(),
        p_delivery_address: delivery_address.trim(),
        p_city: city.trim(),
        p_postal_code:
          typeof postal_code === "string"
            ? postal_code.trim() || null
            : null,
        p_items: validItems,
        p_customer_id: user.id,
      }
    );

    if (error) {
      console.error("Purchase request error:", error.message);

      return NextResponse.json(
        {
          error:
            "Unable to submit your purchase request. Please try again.",
        },
        { status: 500 }
      );
    }

    if (!data?.success) {
      return NextResponse.json(
        { error: "Unable to create your purchase request." },
        { status: 500 }
      );
    }

    // 6. Return order details to checkout
    return NextResponse.json(
      {
        message: "Your purchase request was submitted successfully.",
        order: data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Orders API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
