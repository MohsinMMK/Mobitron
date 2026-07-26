type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

const rateLimitKey = "__mobitron_public_rate_limits__";
const maximumTrackedClients = 10_000;

function rateLimitStore() {
  const globalObject = globalThis as typeof globalThis & {
    [rateLimitKey]?: Map<string, RateLimitEntry>;
  };

  globalObject[rateLimitKey] ??= new Map();
  return globalObject[rateLimitKey];
}

function clientIdentifier(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ipAddress =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = request.headers.get("user-agent")?.slice(0, 80) ?? "unknown";
  return `${ipAddress}:${userAgent}`;
}

export function consumePublicRateLimit(
  request: Request,
  action: string,
  maximumRequests: number,
  windowMilliseconds: number,
): RateLimitResult {
  const now = Date.now();
  const store = rateLimitStore();

  if (store.size >= maximumTrackedClients) {
    for (const [storedKey, entry] of store) {
      if (entry.resetAt <= now) {
        store.delete(storedKey);
      }
    }

    while (store.size >= maximumTrackedClients) {
      const oldestKey = store.keys().next().value;
      if (typeof oldestKey !== "string") break;
      store.delete(oldestKey);
    }
  }

  const key = `${action}:${clientIdentifier(request)}`;
  const current = store.get(key);

  if (!current || current.resetAt <= now) {
    store.set(key, {
      count: 1,
      resetAt: now + windowMilliseconds,
    });
    return { allowed: true };
  }

  if (current.count >= maximumRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((current.resetAt - now) / 1000),
      ),
    };
  }

  current.count += 1;
  return { allowed: true };
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return Response.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: { "retry-after": String(retryAfterSeconds) },
    },
  );
}
