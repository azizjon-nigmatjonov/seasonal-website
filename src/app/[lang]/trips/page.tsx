import type { Metadata } from "next";
import { TripsView } from "@/components/trips";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/trips">): Promise<Metadata> => pageTitle(params, "trip.title", "trips");

export default function Page() {
  return <TripsView />;
}
