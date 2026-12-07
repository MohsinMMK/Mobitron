// Liveness and release check for the VPS container and Caddy. It reads no
// data and needs no Supabase configuration. `commit` is the source commit the
// image was built from (SOURCE_COMMIT build argument), so the container health
// check can confirm the expected release is the one running.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { status: "ok", commit: process.env.SOURCE_COMMIT ?? "unknown" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
