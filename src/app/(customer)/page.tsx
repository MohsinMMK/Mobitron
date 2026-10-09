import { pageMetadata, pageGraph } from "@/lib/seo";
import { StructuredData } from "@/components/public/StructuredData";
import type { Metadata } from "next";

import { LandingPage } from "@/components/public/LandingPage";

export const metadata: Metadata = pageMetadata('/', 'Devices, repairs, and business technology in Doha', 'Shop devices, request expert repairs, and plan company technology projects with Mobitron in Doha.');

export default function HomePage() {
  return <><StructuredData graph={pageGraph('/', 'Devices, repairs, and business technology in Doha', 'Shop devices, request expert repairs, and plan company technology projects with Mobitron in Doha.')} /><LandingPage /></>;
}
