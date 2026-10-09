import { serializeStructuredData } from "@/lib/seo";

export function StructuredData({ graph }: { graph: object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: serializeStructuredData({ "@context": "https://schema.org", "@graph": graph }),
  }} />;
}
