
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      customer_name,
      email,
      phone,
      delivery_address,
      city,
      postal_code,
      items,
    } = body;

    // Validate customer details
    if (
      !customer_name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !delivery_address?.trim() ||
      !city?.trim()
    ) {
      return NextResponse.json(
        { error: "Please complete all required customer and delivery details." },
        { status: 400 }
      );
    }

    // Validate cart items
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
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.id) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
    );

    if (invalidItem) {
      return NextResponse.json(
        { error: "Invalid product or quantity in your cart." },
        { status: 400 }
      );
    }

    // Create purchase request in Supabase
    const { data, error } = await supabase.rpc(
      "create_purchase_request",
      {
        p_customer_name: customer_name.trim(),
        p_email: email.trim(),
        p_phone: phone.trim(),
        p_delivery_address: delivery_address.trim(),
        p_city: city.trim(),
        p_postal_code: postal_code?.trim() || null,
        p_items: validItems,
      }
    );

    if (error) {
      console.error("Purchase request error:", error.message);

      return NextResponse.json(
        { error: "Unable to submit your purchase request. Please try again." },
        { status: 500 }
      );
    }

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
