import { ImageResponse } from "next/og";

export const socialImageSize = { width: 1200, height: 630 };
export const socialImageContentType = "image/png";
export const socialImageAlt =
  "Info Hub Zimbabwe — Bridging the Information Gap";

/**
 * Branded social preview shared by opengraph-image and twitter-image.
 * Solid editorial blocks only (no gradients), matching the site palette.
 */
export function createSocialImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#1E1B4B",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 18,
              height: 64,
              backgroundColor: "#2563EB",
              marginRight: 12,
            }}
          />
          <div
            style={{
              width: 18,
              height: 64,
              backgroundColor: "#7C3AED",
              marginRight: 24,
            }}
          />
          <div
            style={{
              color: "#F8FAFC",
              fontSize: 30,
              letterSpacing: 6,
              textTransform: "uppercase",
            }}
          >
            Info Hub Zimbabwe
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#F8FAFC",
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1.05,
              maxWidth: 980,
            }}
          >
            Bridging the Information Gap.
          </div>
          <div
            style={{
              color: "#C7D2FE",
              fontSize: 32,
              marginTop: 24,
              maxWidth: 900,
              lineHeight: 1.3,
            }}
          >
            Scholarships, 0% commission tutoring, mentorship, and free
            host-family support for Zimbabwean students.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#FBBF24",
            fontSize: 26,
          }}
        >
          <div>infohubzim.org</div>
          <div
            style={{ width: 140, height: 10, backgroundColor: "#F59E0B" }}
          />
        </div>
      </div>
    ),
    socialImageSize
  );
}
