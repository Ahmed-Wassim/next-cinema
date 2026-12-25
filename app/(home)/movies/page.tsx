import { MoviesPageClient } from "@/components/home/MoviesPageClient";

export const metadata = {
  title: "Now Showing",
  description: "Find a film and book your next cinema screening at Lumière.",
};

export default function MoviesPage() {
  return <MoviesPageClient />;
}
