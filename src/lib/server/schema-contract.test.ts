// @vitest-environment node

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const schema = readFileSync(resolve("supabase/schema.sql"), "utf8");
const migration = readFileSync(
  resolve(
    "supabase/migrations/202608080001_atomic_repair_persistence.sql",
  ),
  "utf8",
);
const photoAttachmentMigration = readFileSync(
  resolve(
    "supabase/migrations/202608080002_atomic_photo_attachment.sql",
  ),
  "utf8",
);

describe.each([
  ["bootstrap schema", schema],
  ["atomic persistence migration", migration],
])("%s security contract", (_name, sql) => {
  it("restricts the atomic persistence RPC to the service role", () => {
    expect(sql).toContain("security invoker\nset search_path = ''");
    expect(sql).toMatch(
      /revoke execute on function public\.persist_repair_request\(jsonb, text\[\], jsonb, jsonb\)\s+from public, anon, authenticated;/,
    );
    expect(sql).toMatch(
      /grant execute on function public\.persist_repair_request\(jsonb, text\[\], jsonb, jsonb\)\s+to service_role;/,
    );
    expect(sql).toContain("as photo(storage_path)");
  });

  it("scopes technician object reads through the assigned repair request", () => {
    expect(sql).toMatch(
      /from public\.repair_photos\s+join public\.repair_requests[\s\S]+join public\.technicians[\s\S]+technicians\.profile_id = \(select auth\.uid\(\)\)/,
    );
  });
});

describe("bootstrap technician write policies", () => {
  it("does not expose direct technician aggregate mutations", () => {
    expect(schema).not.toContain('"technicians update assigned leads"');
    expect(schema).not.toContain(
      '"technicians add assigned timeline events"',
    );
  });
});

describe("technician write-policy migration", () => {
  it("removes direct database mutations that bypass the server workflow", () => {
    expect(migration).toContain(
      'drop policy if exists "technicians update assigned leads"',
    );
    expect(migration).toContain(
      'drop policy if exists "technicians add assigned timeline events"',
    );
  });
});

describe.each([
  ["bootstrap schema", schema],
  ["atomic photo attachment migration", photoAttachmentMigration],
])("%s photo attachment contract", (_name, sql) => {
  it("locks the request before attaching one request-scoped photo batch", () => {
    expect(sql).toMatch(
      /from public\.repair_requests[\s\S]+status_token = p_status_token[\s\S]+for update;/,
    );
    expect(sql).toContain(
      "'repair-photos/requests/' || p_request_id::text || '/'",
    );
    expect(sql).toMatch(
      /if exists \([\s\S]+from public\.repair_photos[\s\S]+repair_request_id = p_request_id[\s\S]+return false;/,
    );
  });

  it("restricts photo attachment to the service role", () => {
    expect(sql).toContain("security invoker\nset search_path = ''");
    expect(sql).toMatch(
      /revoke execute on function public\.attach_repair_photos\(uuid, text, text\[\]\)\s+from public, anon, authenticated;/,
    );
    expect(sql).toMatch(
      /grant execute on function public\.attach_repair_photos\(uuid, text, text\[\]\)\s+to service_role;/,
    );
  });
});
