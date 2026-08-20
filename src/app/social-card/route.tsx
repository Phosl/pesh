import { ImageResponse } from "next/og";

export function GET(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          background: "#090908",
          color: "#f3f0e7",
          padding: "64px 72px",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-190px",
            right: "-90px",
            display: "flex",
            width: "580px",
            height: "580px",
            border: "72px solid #d70e17",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            display: "flex",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          Lior Bentov · Multidisciplinary artist
        </div>
        <div
          style={{
            display: "flex",
            marginLeft: "-12px",
            fontSize: 238,
            fontWeight: 800,
            letterSpacing: "-0.09em",
            lineHeight: 0.8,
          }}
        >
          PESH
        </div>
        <div
          style={{
            display: "flex",
            width: "100%",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(243, 240, 231, 0.28)",
            paddingTop: 24,
            fontSize: 27,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span>Murals · Ceramics · Prints</span>
          <span>Studio / Tel Aviv</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  );
}
