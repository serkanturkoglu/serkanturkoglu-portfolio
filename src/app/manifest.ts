import type { MetadataRoute } from "next";
import { about } from "@/data/siteContent";

// Lets phones add the site to the home screen with its own name, colours and icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${about.name} — ${about.role}`,
    short_name: about.name,
    description: about.shortBio,
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0c",
    theme_color: "#0b0b0c",
    icons: [
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
