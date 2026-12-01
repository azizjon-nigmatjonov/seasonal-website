import type { Metadata } from "next";
import { NewTripView } from "@/components/trips";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/trips/new">): Promise<Metadata> => pageTitle(params, "trip.open", "trips/new");

export default function Page() {
  return <NewTripView />;
}
