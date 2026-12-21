interface SupabaseConfig {
  url: string;
  serviceKey: string;
  bucket: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || "zinora-media").trim();
  if (!url || !serviceKey) return null;
  return { url, serviceKey, bucket };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

function authHeaders(serviceKey: string, extra?: Record<string, string>) {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra,
  };
}

export async function sbSelect<T>(
  table: string,
  query = "select=*"
): Promise<T[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error("Supabase not configured");

  const res = await fetch(`${cfg.url}/rest/v1/${table}?${query}`, {
    method: "GET",
    headers: authHeaders(cfg.serviceKey),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase SELECT ${table} failed (${res.status})`);
  }
  return (await res.json()) as T[];
}

export async function sbUpsert<T extends Record<string, unknown>>(
  table: string,
  row: T,
  onConflict = "key"
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error("Supabase not configured");

  const res = await fetch(
    `${cfg.url}/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`,
    {
      method: "POST",
      headers: authHeaders(cfg.serviceKey, {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify(row),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Supabase UPSERT ${table} failed (${res.status}): ${errText}`);
  }
}

export async function sbInsert<T extends Record<string, unknown>>(
  table: string,
  row: T
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error("Supabase not configured");

  const res = await fetch(`${cfg.url}/rest/v1/${table}`, {
    method: "POST",
    headers: authHeaders(cfg.serviceKey, {
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    }),
    body: JSON.stringify(row),
    cache: "no-store",
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Supabase INSERT ${table} failed (${res.status}): ${errText}`);
  }
}

export async function sbPatch<T extends Record<string, unknown>>(
  table: string,
  filterQuery: string,
  patch: T
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error("Supabase not configured");

  const res = await fetch(`${cfg.url}/rest/v1/${table}?${filterQuery}`, {
    method: "PATCH",
    headers: authHeaders(cfg.serviceKey, {
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    }),
    body: JSON.stringify(patch),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase PATCH ${table} failed (${res.status})`);
  }
}

export async function sbDelete(
  table: string,
  filterQuery: string
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error("Supabase not configured");

  const res = await fetch(`${cfg.url}/rest/v1/${table}?${filterQuery}`, {
    method: "DELETE",
    headers: authHeaders(cfg.serviceKey),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase DELETE ${table} failed (${res.status})`);
  }
}

export async function sbUploadImage(
  fileName: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error("Supabase not configured");

  const objectPath = encodeURIComponent(fileName);
  const res = await fetch(
    `${cfg.url}/storage/v1/object/${cfg.bucket}/${objectPath}`,
    {
      method: "POST",
      headers: authHeaders(cfg.serviceKey, {
        "Content-Type": contentType,
        "x-upsert": "true",
      }),
      body: new Uint8Array(buffer),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Supabase Storage upload failed (${res.status}): ${errText}`);
  }

  return `${cfg.url}/storage/v1/object/public/${cfg.bucket}/${objectPath}`;
}

export async function sbListStorageImages(): Promise<
  { url: string; name: string; source: "uploaded" }[]
> {
  const cfg = getSupabaseConfig();
  if (!cfg) return [];

  try {
    const res = await fetch(
      `${cfg.url}/storage/v1/object/list/${cfg.bucket}`,
      {
        method: "POST",
        headers: authHeaders(cfg.serviceKey, {
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          prefix: "",
          limit: 100,
          sortBy: { column: "created_at", order: "desc" },
        }),
        cache: "no-store",
      }
    );
    if (!res.ok) return [];
    const items = (await res.json()) as Array<{ name?: string }>;
    return items
      .filter((it) => it.name && /\.(jpg|jpeg|png|webp|avif)$/i.test(it.name))
      .map((it) => ({
        url: `${cfg.url}/storage/v1/object/public/${cfg.bucket}/${encodeURIComponent(it.name!)}`,
        name: it.name!,
        source: "uploaded" as const,
      }));
  } catch {
    return [];
  }
}
