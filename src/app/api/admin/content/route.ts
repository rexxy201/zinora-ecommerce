import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getStoreContent,
  resetStoreContent,
  saveStoreContent,
  StoreContent,
} from "@/lib/content-store";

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
    const current = await getStoreContent();

    const updated: StoreContent = {
      heroSlides: body.heroSlides ?? current.heroSlides,
      collections: body.collections ?? current.collections,
      about: body.about ?? current.about,
      products: body.products ?? current.products,
      gallery: body.gallery ?? current.gallery,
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
