
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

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
      payment_method,
      items,
    } = body;

    // Validate required customer details.
    if (
      !customer_name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !delivery_address?.trim() ||
      !city?.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!["COD", "Card"].includes(payment_method)) {
      return NextResponse.json(
        { success: false, message: "Invalid payment method." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return NextResponse.json(
        { success: false, message: "Your shopping cart is empty or invalid." },
        { status: 400 }
      );
    }

    // Validate product IDs and quantities.
    
    const validItems = items.every(
    (item: { id?: string; quantity?: number }) => {
        return (
        typeof item.id === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.id) &&
        typeof item.quantity === "number" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 100
        );
    }
    );


    if (!validItems) {
      return NextResponse.json(
        { success: false, message: "Invalid products or quantities." },
        { status: 400 }
      );
    }

    // Create a server-side Supabase client.
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Create the order through the secure database function.
    const { data, error } = await supabase.rpc(
      "create_customer_order",
      {
        p_customer_name: customer_name.trim(),
        p_email: email.trim(),
        p_phone: phone.trim(),
        p_delivery_address: delivery_address.trim(),
        p_city: city.trim(),
        p_postal_code: postal_code?.trim() || null,
        p_payment_method: payment_method,
        p_items: items.map(
          (item: { id: string; quantity: number }) => ({
            id: item.id,
            quantity: item.quantity,
          })
        ),
      }
    );

    if (error) {
      console.error("Order creation error:", error.message);

      return NextResponse.json(
        {
          success: false,
          message: error.message.includes("Insufficient stock")
            ? error.message
            : "Unable to place your order. Please check your details and try again.",
        },
        { status: 400 }
      );
    }

    const order = data?.[0];

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order could not be created." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your order has been placed successfully!",
        order: {
          id: order.order_id,
          order_number: order.order_number,
          subtotal: order.subtotal,
          delivery_fee: order.delivery_fee,
          total: order.total,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order API error:", error);

    return NextResponse.json(
      { success: false, message: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
