import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getStoreContent,
  resetStoreContent,
  saveStoreContent,
  StoreContent,
} from "@/lib/content-store";
import { sanitizeHref } from "@/lib/security";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const content = await getStoreContent();
  return NextResponse.json(content);
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const body = (await request.json()) as Partial<StoreContent>;
    const current = await getStoreContent({ strict: true });

    const heroSlides = Array.isArray(body.heroSlides)
      ? body.heroSlides
          .filter((s) => s && typeof s.id === "string" && typeof s.image === "string")
          .map((s) => ({
            ...s,
            primaryCtaHref: sanitizeHref(s.primaryCtaHref, "/shop"),
            secondaryCtaHref: sanitizeHref(s.secondaryCtaHref, "/#about"),
          }))
      : current.heroSlides;

    const collections = Array.isArray(body.collections)
      ? body.collections
          .filter((c) => c && typeof c.id === "string" && typeof c.image === "string")
          .map((c) => ({
            ...c,
            href: sanitizeHref(c.href, "/shop"),
          }))
      : current.collections;

    const products = Array.isArray(body.products)
      ? body.products
          .filter(
            (p) =>
              p &&
              typeof p.slug === "string" &&
              p.slug.trim().length > 0 &&
              typeof p.name === "string" &&
              p.name.trim().length > 0 &&
              typeof p.priceNGN === "number" &&
              Number.isFinite(p.priceNGN) &&
              p.priceNGN >= 0
          )
          .map((p) => ({
            ...p,
            slug: p.slug.trim(),
            name: p.name.trim(),
            colors: Array.isArray(p.colors) && p.colors.length > 0
              ? p.colors
              : [{ name: "Royal Purple", hex: "#6d28d9" }],
            sizes: Array.isArray(p.sizes) && p.sizes.length > 0
              ? p.sizes
              : ["M"],
            gallery: Array.isArray(p.gallery) && p.gallery.length > 0
              ? p.gallery
              : [p.image],
          }))
      : current.products;

    const gallery = Array.isArray(body.gallery)
      ? body.gallery.filter((g) => g && typeof g.src === "string")
      : current.gallery;

    const about =
      body.about && typeof body.about === "object"
        ? { ...current.about, ...body.about }
        : current.about;

    const updated: StoreContent = {
      heroSlides: heroSlides.length > 0 ? heroSlides : current.heroSlides,
      collections: collections.length > 0 ? collections : current.collections,
      about,
      products,
      gallery,
    };

    await saveStoreContent(updated);
    revalidatePath("/", "layout");

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Failed to save store content:", err);
    return NextResponse.json(
      { error: "Failed to save store content." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const defaults = await resetStoreContent();
    revalidatePath("/", "layout");
    return NextResponse.json(defaults);
  } catch (err) {
    console.error("Failed to reset store content:", err);
    return NextResponse.json(
      { error: "Failed to reset store content." },
      { status: 500 }
    );
  }
}
