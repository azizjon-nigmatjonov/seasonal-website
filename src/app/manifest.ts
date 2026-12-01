import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Seasonal",
    short_name: "Seasonal",
    description: "Skiing and snowboarding in Uzbekistan",
    start_url: "/",
    display: "standalone",
    background_color: "#eef3f7",
    theme_color: "#eef3f7",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
