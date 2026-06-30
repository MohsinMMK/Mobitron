import { createServiceClient } from "@/lib/server/supabase-service";

const bucket = "repair-photos";

export async function POST(request: Request) {
  const formData = await request.formData();
  const files = formData
    .getAll("photos")
    .filter((value): value is File => value instanceof File)
    .slice(0, 3);

  if (files.length === 0) {
    return Response.json({ paths: [] });
  }

  const supabase = createServiceClient();

  if (!supabase) {
    return Response.json({
      paths: files.map((file, index) => {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        return `demo/${Date.now()}-${index}-${safeName}`;
      }),
    });
  }

  const paths: string[] = [];

  for (const [index, file] of files.entries()) {
    if (!file.type.startsWith("image/")) {
      return Response.json(
        { error: "Only image uploads are supported" },
        { status: 400 },
      );
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `requests/${crypto.randomUUID()}-${index}-${safeName}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { contentType: file.type, upsert: false });

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    paths.push(`${bucket}/${path}`);
  }

  return Response.json({ paths });
}
