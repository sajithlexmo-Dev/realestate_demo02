import Hero from "@/components/Hero";
import Properties from "@/components/Properties";
import Offer from "@/components/Offer";
import Agents from "@/components/Agents";
import Closing from "@/components/Closing";

export default function Page() {
  return (
    <>
      <main>
        <Hero />
        <Properties />
        <Offer />
        <Agents />
      </main>
      <Closing />
    </>
  );
}
