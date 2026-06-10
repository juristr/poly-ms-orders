import { request } from "undici";
import type { VerifiedUser } from "../types.js";

const AUTH_URL = process.env.AUTH_URL || "http://localhost:3001";

// Verify the incoming Authorization header by delegating to poly-ms-auth.
// Returns the verified user, or null if the token is missing/invalid.
export async function verifyUser(
  authorization: string | undefined
): Promise<VerifiedUser | null> {
  if (!authorization) return null;

  const { statusCode, body } = await request(`${AUTH_URL}/verify`, {
    headers: { authorization },
  });

  if (statusCode !== 200) {
    body.dump();
    return null;
  }

  return (await body.json()) as VerifiedUser;
}
