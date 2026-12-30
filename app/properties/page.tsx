import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import PropertyList from "@/components/PropertyList";

export const metadata: Metadata = { title: "Property list", description: "Search every home we have for sale." };

export default function Page() {
  return (
    <main className="page">
      <PageHead title="Property list" active="/properties" />
      <PropertyList />
    </main>
  );
}
