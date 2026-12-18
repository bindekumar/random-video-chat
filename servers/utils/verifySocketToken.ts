
import jwt from "jsonwebtoken";

export interface SocketUser {
  id: string;
  username?: string;
}

export function verifySocketToken(
  token?: string | null
): SocketUser | null {
  if (!token) {
    return null;
  }

  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    console.error("JWT_SECRET is not configured.");
    return null;
  }

  try {
    const decoded = jwt.verify(
      token,
      JWT_SECRET
    ) as SocketUser;

    return decoded;
  } catch {
    return null;
  }
}
