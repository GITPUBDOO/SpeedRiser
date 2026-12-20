// Server-side Firebase ID token verification (prevents spoofed uid/email).
// Uses Google's official Identity Toolkit REST endpoint with the project API key.

export interface VerifiedUser {
  uid: string;
  email?: string;
}

export async function verifyBearerToken(
  authHeader: string | null,
): Promise<{ user: VerifiedUser | null; error?: string }> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    return { user: null, error: "Firebase API key not configured on server." };
  }
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { user: null, error: "Missing Authorization Bearer token. Please sign in first." };
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return { user: null, error: "Empty Firebase ID token." };
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      },
    );
    if (!res.ok) {
      return { user: null, error: "Invalid or expired sign-in token." };
    }
    const data = (await res.json()) as {
      users?: { localId?: string; email?: string }[];
    };
    const u = data.users?.[0];
    if (!u?.localId) {
      return { user: null, error: "Could not verify user account." };
    }
    return { user: { uid: u.localId, email: u.email } };
  } catch {
    return { user: null, error: "Token verification service unavailable." };
  }
}

