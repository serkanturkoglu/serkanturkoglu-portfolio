import { ImageResponse } from "next/og";
import { about } from "@/data/siteContent";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon for phones: the initials of the name on the site's own
// dark background, generated from the name so it never drifts out of date.
export default function AppleIcon() {
  const initials = about.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0b0b0c",
          color: "#f4f3ef",
          fontFamily: "sans-serif",
          fontSize: 84,
          fontWeight: 800,
          letterSpacing: -3,
        }}
      >
        {initials}
      </div>
    ),
    { ...size }
  );
}
