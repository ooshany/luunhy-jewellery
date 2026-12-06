
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "../../../../../../utils/supabase/server";

export async function POST(request: NextRequest) {
  try {
    // Verify administrator
    const supabase = await createServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in." },
        { status: 401 }
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL;

    if (
      !adminEmail ||
      user.email?.toLowerCase() !== adminEmail.toLowerCase()
    ) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    // Get uploaded file
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image." },
        { status: 400 }
      );
    }

    // Validate image type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP and GIF images are allowed." },
        { status: 400 }
      );
    }

    // Maximum file size: 5 MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image size must not exceed 5 MB." },
        { status: 400 }
      );
    }

    // Create server-side Supabase client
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

    // Generate a unique filename
    const extension = file.type.split("/")[1].replace("jpeg", "jpg");
    const fileName = `${randomUUID()}.${extension}`;
    const filePath = `products/${fileName}`;

    // Upload image to Supabase Storage
    const { error: uploadError } = await supabaseAdmin.storage
      .from("product-images")
      .upload(filePath, await file.arrayBuffer(), {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 }
      );
    }

    // Generate public image URL
    const { data } = supabaseAdmin.storage
      .from("product-images")
      .getPublicUrl(filePath);

    return NextResponse.json(
      {
        message: "Image uploaded successfully.",
        image_url: data.publicUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      { error: "Unable to upload image." },
      { status: 500 }
    );
  }
}
