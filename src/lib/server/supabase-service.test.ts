import { describe, expect, it } from "vitest";

import {
  resolveSupabaseServiceConfiguration,
  SupabaseConfigurationError,
} from "./supabase-service";

describe("Supabase service configuration", () => {
  it("allows an unconfigured in-memory store outside production", () => {
    expect(
      resolveSupabaseServiceConfiguration({ NODE_ENV: "test" }),
    ).toBeNull();
  });

  it("rejects partial configuration in every environment", () => {
    expect(() =>
      resolveSupabaseServiceConfiguration({
        NODE_ENV: "development",
        NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
      }),
    ).toThrow(SupabaseConfigurationError);
  });

  it("requires persistent storage in production", () => {
    expect(() =>
      resolveSupabaseServiceConfiguration({ NODE_ENV: "production" }),
    ).toThrow(/persistence is required in production/i);
  });

  it("accepts a complete server configuration", () => {
    expect(
      resolveSupabaseServiceConfiguration({
        NODE_ENV: "production",
        NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      }),
    ).toEqual({
      url: "https://project.supabase.co",
      anonKey: "anon-key",
      serviceRoleKey: "service-role-key",
    });
  });
});
