
import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "../../../../../utils/supabase/server";

async function checkAdmin() {
  const supabase = await createServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      authorized: false,
      status: 401,
      message: "Please log in.",
    };
  }

  const adminEmail = process.env.ADMIN_EMAIL;

  if (!adminEmail || user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
    return {
      authorized: false,
      status: 403,
      message: "Administrator access required.",
    };
  }

  return { authorized: true, user };
}

function getAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

// GET: Retrieve all products for the admin
export async function GET() {
  try {
    const auth = await checkAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.message },
        { status: auth.status }
      );
    }

    const supabaseAdmin = getAdminClient();

    const { data: products, error } = await supabaseAdmin
      .from("products")
      .select(`
        id,
        name,
        description,
        price,
        material,
        gemstone,
        weight,
        stock_quantity,
        is_available,
        category_id,
        created_at,
        product_images (
          id,
          image_url
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ products });
  } catch {
    return NextResponse.json(
      { error: "Unable to retrieve products." },
      { status: 500 }
    );
  }
}

// POST: Add a new product
export async function POST(request: NextRequest) {
  try {
    const auth = await checkAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.message },
        { status: auth.status }
      );
    }

    const body = await request.json();

    const {
      name,
      description,
      price,
      material,
      gemstone,
      weight,
      stock_quantity,
      is_available,
      category_id,
      image_urls,
    } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isInteger(Number(stock_quantity)) ||
      Number(stock_quantity) < 0
    ) {
      return NextResponse.json(
        { error: "Please provide a valid product name, price and stock quantity." },
        { status: 400 }
      );
    }

    if (
      category_id &&
      (typeof category_id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category_id))
    ) {
      return NextResponse.json(
        { error: "Invalid category ID." },
        { status: 400 }
      );
    }

    if (
      image_urls !== undefined &&
      (!Array.isArray(image_urls) ||
        !image_urls.every(
          (url: unknown) =>
            typeof url === "string" &&
            /^https?:\/\/.+/i.test(url.trim())
        ))
    ) {
      return NextResponse.json(
        { error: "Image URLs must be valid HTTP or HTTPS URLs." },
        { status: 400 }
      );
    }

    const supabaseAdmin = getAdminClient();

    const { data: product, error: productError } = await supabaseAdmin
      .from("products")
      .insert({
        name: name.trim(),
        description: description || null,
        price: Number(price),
        material: material || null,
        gemstone: gemstone || null,
        weight: weight === "" || weight == null ? null : Number(weight),
        stock_quantity: Number(stock_quantity),
        is_available: is_available ?? true,
        category_id: category_id || null,
      })
      .select()
      .single();

    if (productError) {
      return NextResponse.json(
        { error: productError.message },
        { status: 500 }
      );
    }

    const imageUrls: string[] = image_urls || [];

    if (imageUrls.length > 0) {
      const imageRecords = imageUrls.map((url) => ({
        product_id: product.id,
        image_url: url.trim(),
      }));

      const { error: imageError } = await supabaseAdmin
        .from("product_images")
        .insert(imageRecords);

      if (imageError) {
        await supabaseAdmin
          .from("products")
          .delete()
          .eq("id", product.id);

        return NextResponse.json(
          { error: imageError.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        message: "Product created successfully.",
        product,
      },
      { status: 201 }
    );
    } catch (error) {
    console.error("Admin products API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create product.",
      },
      { status: 500 }
    );
  }
}
