
import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

const CREDENTIAL_TTL_SECONDS = 60 * 60;

export async function GET() {
  try {
    const turnSecret = process.env.TURN_SECRET;
    const turnHost =
      process.env.TURN_HOST || "srv2028371.hstgr.cloud";

    if (!turnSecret || !turnHost) {
      console.error("TURN server environment is not configured.");

      return NextResponse.json(
        {
          success: false,
          message: "TURN server is not configured.",
        },
        { status: 503 }
      );
    }

    // Coturn REST authentication:
    // username = expiry timestamp + unique application identifier
    const expiresAt =
      Math.floor(Date.now() / 1000) + CREDENTIAL_TTL_SECONDS;

    const username = `${expiresAt}:vchatz`;

    const credential = createHmac("sha1", turnSecret)
      .update(username)
      .digest("base64");

    const iceServers: RTCIceServer[] = [
      {
        urls: [
          "stun:stun.l.google.com:19302",
          "stun:stun1.l.google.com:19302",
          "stun:stun2.l.google.com:19302",
        ],
      },
      {
        urls: [
          `turn:${turnHost}:3478?transport=udp`,
          `turn:${turnHost}:3478?transport=tcp`,
        ],
        username,
        credential,
      },
    ];

    return NextResponse.json(
      {
        success: true,
        iceServers,
        expiresAt,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
        },
      }
    );
  } catch (error) {
    console.error("TURN credentials error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate TURN credentials.",
      },
      { status: 500 }
    );
  }
}
