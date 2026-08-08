import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type SupabaseServiceEnvironment = {
  NODE_ENV?: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
};

type SupabaseServiceConfiguration = {
  url: string;
  anonKey: string;
  serviceRoleKey: string;
};

const configurationKeys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

export class SupabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseConfigurationError";
  }
}

export function resolveSupabaseServiceConfiguration(
  environment: SupabaseServiceEnvironment,
): SupabaseServiceConfiguration | null {
  const values = {
    NEXT_PUBLIC_SUPABASE_URL:
      environment.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      environment.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "",
    SUPABASE_SERVICE_ROLE_KEY:
      environment.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "",
  };
  const missingKeys = configurationKeys.filter((key) => !values[key]);
  const configuredKeyCount = configurationKeys.length - missingKeys.length;

  if (configuredKeyCount === 0 && environment.NODE_ENV !== "production") {
    return null;
  }

  if (missingKeys.length > 0) {
    const context =
      environment.NODE_ENV === "production"
        ? "Supabase persistence is required in production."
        : "Supabase configuration is incomplete.";
    throw new SupabaseConfigurationError(
      `${context} Missing ${missingKeys.join(", ")}.`,
    );
  }

  return {
    url: values.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: values.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    serviceRoleKey: values.SUPABASE_SERVICE_ROLE_KEY,
  };
}

export function isSupabaseConfigurationError(
  error: unknown,
): error is SupabaseConfigurationError {
  return error instanceof SupabaseConfigurationError;
}

let cachedClient: SupabaseClient | undefined;

export function createServiceClient() {
  const configuration = resolveSupabaseServiceConfiguration(process.env);

  if (!configuration) {
    return null;
  }

  cachedClient ??= createClient(
    configuration.url,
    configuration.serviceRoleKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );

  return cachedClient;
}
