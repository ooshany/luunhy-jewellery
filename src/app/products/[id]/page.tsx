
import { createClient } from "../../../../utils/supabase/server";
import { notFound } from "next/navigation";
import { ProductDetailsClient } from "./ProductDetailsClient";

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: product, error } = await supabase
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
      product_images (
        image_url
      )
    `)
    .eq("id", id)
    .single();

  if (error || !product) {
    notFound();
  }

  return <ProductDetailsClient product={product} />;
}
