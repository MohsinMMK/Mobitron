import { ArrowRight, BadgeCheck, MapPin, ShieldCheck, Wrench } from "lucide-react";
import Link from "next/link";

export function SeoRepairRequestPanel({
  sourcePath,
  deviceLabel,
  issueLabel,
  repairMode,
  warrantyLabel,
  hint,
}: {
  sourcePath: string;
  deviceLabel: string;
  issueLabel: string;
  repairMode: string;
  warrantyLabel: string;
  hint: string;
}) {
  const bookingHref = createBookingHref(sourcePath);

  return (
    <aside className="rounded-xl border border-[#dddddd] bg-white p-6">
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-md bg-[#181d26] text-white">
          <Wrench className="size-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#1b61c9]">
            Start request
          </p>
          <h2 className="mt-1 text-2xl font-normal leading-tight text-[#181d26]">
            Book {deviceLabel} {issueLabel.toLowerCase()}
          </h2>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-[#333840]">{hint}</p>

      <div className="mt-5 grid gap-3 text-sm">
        <SummaryRow icon={MapPin} label="City" value="Hyderabad" />
        <SummaryRow icon={BadgeCheck} label="Repair mode" value={repairMode} />
        <SummaryRow icon={ShieldCheck} label="Warranty" value={warrantyLabel} />
      </div>

      <Link
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white"
        data-testid="seo-repair-primary-link"
        href={bookingHref}
      >
        Start repair request
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>

      <div
        className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] lg:hidden"
        data-testid="seo-repair-mobile-cta"
      >
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 rounded-xl border border-[#dddddd] bg-white px-3 py-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#181d26] text-white">
              <Wrench className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-[#181d26]">
                {deviceLabel} {issueLabel}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-[#41454d]">
                <ShieldCheck
                  className="size-3.5 shrink-0 text-[#aa2d00]"
                  aria-hidden="true"
                />
                <span className="truncate">Quote before work</span>
              </div>
            </div>
          </div>
          <Link
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white"
            data-testid="seo-repair-mobile-link"
            href={bookingHref}
          >
            Start request
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

function createBookingHref(sourcePath: string) {
  const normalizedSourcePath = normalizeSourcePath(sourcePath);
  const pathSegments = normalizedSourcePath
    .split("/")
    .filter(Boolean)
    .map(decodePathSegment);
  const cityIndex = pathSegments.findIndex(
    (segment) => segment.toLowerCase() === "hyderabad",
  );
  const [category, brand, model, issue] =
    cityIndex >= 0 ? pathSegments.slice(cityIndex + 1, cityIndex + 5) : [];
  const query = new URLSearchParams();

  if (category) query.set("category", category);
  if (brand) query.set("brand", brand);
  if (model) query.set("model", model);
  if (issue) query.set("issue", issue);
  query.set("sourcePath", normalizedSourcePath);

  return `/book?${query.toString()}`;
}

function normalizeSourcePath(sourcePath: string) {
  const trimmedSourcePath = sourcePath.trim();

  try {
    const parsedUrl = new URL(trimmedSourcePath, "https://mobitron.invalid");
    const pathname = parsedUrl.pathname.replace(/\/+$/, "");
    return pathname || "/";
  } catch {
    const [pathname = ""] = trimmedSourcePath.split(/[?#]/, 1);
    const normalizedPathname = pathname
      .replace(/^\/+/, "")
      .replace(/\/+$/, "");

    return normalizedPathname ? `/${normalizedPathname}` : "/";
  }
}

function decodePathSegment(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function SummaryRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Wrench;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-[#f8fafc] px-3 py-2">
      <div className="flex items-center gap-2 text-[#41454d]">
        <Icon className="size-4 text-[#1b61c9]" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <span className="font-medium capitalize text-[#181d26]">{value}</span>
    </div>
  );
}
