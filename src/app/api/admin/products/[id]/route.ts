
import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "../../../../../../utils/supabase/server";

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

// PATCH: Update an existing product
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await checkAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.message },
        { status: auth.status }
      );
    }

    const { id } = await context.params;

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "name",
      "description",
      "price",
      "material",
      "gemstone",
      "weight",
      "stock_quantity",
      "is_available",
      "category_id",
    ];

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0 && body.image_urls === undefined) {
      return NextResponse.json(
        { error: "No product information provided." },
        { status: 400 }
      );
    }

    if (
      "name" in updates &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return NextResponse.json(
        { error: "Product name is required." },
        { status: 400 }
      );
    }

    if (
      "price" in updates &&
      (!Number.isFinite(Number(updates.price)) || Number(updates.price) < 0)
    ) {
      return NextResponse.json(
        { error: "Invalid product price." },
        { status: 400 }
      );
    }

    if (
      "stock_quantity" in updates &&
      (!Number.isInteger(Number(updates.stock_quantity)) ||
        Number(updates.stock_quantity) < 0)
    ) {
      return NextResponse.json(
        { error: "Invalid stock quantity." },
        { status: 400 }
      );
    }

    if (
      "weight" in updates &&
      updates.weight !== null &&
      updates.weight !== "" &&
      (!Number.isFinite(Number(updates.weight)) || Number(updates.weight) < 0)
    ) {
      return NextResponse.json(
        { error: "Invalid product weight." },
        { status: 400 }
      );
    }

    if (
      "category_id" in updates &&
      updates.category_id !== null &&
      (typeof updates.category_id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(updates.category_id))
    ) {
      return NextResponse.json(
        { error: "Invalid category ID." },
        { status: 400 }
      );
    }

    if (
      "is_available" in updates &&
      typeof updates.is_available !== "boolean"
    ) {
      return NextResponse.json(
        { error: "Availability must be true or false." },
        { status: 400 }
      );
    }

    if ("name" in updates) {
      updates.name = (updates.name as string).trim();
    }

    if ("price" in updates) {
      updates.price = Number(updates.price);
    }

    if ("stock_quantity" in updates) {
      updates.stock_quantity = Number(updates.stock_quantity);
    }

    if ("weight" in updates && updates.weight !== null && updates.weight !== "") {
      updates.weight = Number(updates.weight);
    } else if ("weight" in updates && updates.weight === "") {
      updates.weight = null;
    }

    if (
      body.image_urls !== undefined &&
      (!Array.isArray(body.image_urls) ||
        !body.image_urls.every(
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

    const { data: existingProduct, error: findError } = await supabaseAdmin
      .from("products")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (findError || !existingProduct) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    if (Object.keys(updates).length > 0) {
      const { error: updateError } = await supabaseAdmin
        .from("products")
        .update(updates)
        .eq("id", id);

      if (updateError) {
        return NextResponse.json(
          { error: updateError.message },
          { status: 500 }
        );
      }
    }

    if (body.image_urls !== undefined) {
      const { error: deleteImagesError } = await supabaseAdmin
        .from("product_images")
        .delete()
        .eq("product_id", id);

      if (deleteImagesError) {
        return NextResponse.json(
          { error: deleteImagesError.message },
          { status: 500 }
        );
      }

      if (body.image_urls.length > 0) {
        const imageRecords = body.image_urls.map((url: string) => ({
          product_id: id,
          image_url: url.trim(),
        }));

        const { error: imageError } = await supabaseAdmin
          .from("product_images")
          .insert(imageRecords);

        if (imageError) {
          return NextResponse.json(
            { error: imageError.message },
            { status: 500 }
          );
        }
      }
    }

    const { data: updatedProduct, error: fetchError } = await supabaseAdmin
      .from("products")
      .select(`
        *,
        product_images (
          id,
          image_url
        )
      `)
      .eq("id", id)
      .single();

    if (fetchError) {
      return NextResponse.json(
        { error: fetchError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Product updated successfully.",
      product: updatedProduct,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to update product." },
      { status: 500 }
    );
  }
}

// DELETE: Delete a product
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await checkAdmin();

    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.message },
        { status: auth.status }
      );
    }

    const { id } = await context.params;

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    const supabaseAdmin = getAdminClient();

    const { error } = await supabaseAdmin
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Product deleted successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete product." },
      { status: 500 }
    );
  }
}
