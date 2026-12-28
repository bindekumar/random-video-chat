
// Guest and authenticated user helper

export interface CurrentUser {
  userId: string | null;
  username: string;
  token: string | null;
  isGuest: boolean;
}

export function getCurrentUser(): CurrentUser {
  const guestUser: CurrentUser = {
    userId: null,
    username: "Guest",
    token: null,
    isGuest: true,
  };

  if (typeof window === "undefined") {
    return guestUser;
  }

  try {
    const token = localStorage.getItem("token");

    // No authentication token means Guest.
    if (!token) {
      return guestUser;
    }

    const storedUser = localStorage.getItem("user");

    let parsedUser: Record<string, unknown> = {};

    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser);
      } catch {
        console.warn("Stored user data is invalid.");
      }
    }

    const userId =
      typeof parsedUser._id === "string"
        ? parsedUser._id
        : typeof parsedUser.id === "string"
          ? parsedUser.id
          : typeof parsedUser.userId === "string"
            ? parsedUser.userId
            : null;

    const username =
      typeof parsedUser.username === "string" &&
      parsedUser.username.trim()
        ? parsedUser.username.trim()
        : "User";

    return {
      userId,
      username,
      token,
      isGuest: false,
    };
  } catch (error) {
    console.error("Get current user error:", error);
    return guestUser;
  }
}
