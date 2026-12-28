export type ChatMode = "text" | "video";

export type GenderPreference = "female" | "male" | "any";

export type WaitingUser = {
  userId: string;
  username: string;
  socketId: string;
  isGuest: boolean;
  gender: string;
  type: ChatMode;
  partnerGenderPreference?: GenderPreference;
};

const waitingQueue: WaitingUser[] = [];

/**
 * Normalize user's gender.
 */
const normalizeGender = (gender?: string): string => {
  const value = gender?.trim().toLowerCase();

  if (value === "female" || value === "male") {
    return value;
  }

  return "unknown";
};

/**
 * Normalize partner gender preference.
 */
const normalizePreference = (
  preference?: string
): GenderPreference => {
  const value = preference?.trim().toLowerCase();

  if (value === "female" || value === "male") {
    return value;
  }

  return "any";
};

/**
 * Check whether a preference accepts a partner's gender.
 */
const acceptsGender = (
  preference: GenderPreference,
  partnerGender: string
): boolean => {
  if (preference === "any") {
    return true;
  }

  return preference === normalizeGender(partnerGender);
};

/**
 * Check mutual compatibility between two users.
 *
 * Both users must accept each other's gender.
 * Chat modes must also match.
 */
export const areUsersCompatible = (
  firstUser: WaitingUser,
  secondUser: WaitingUser
): boolean => {
  if (firstUser.type !== secondUser.type) {
    return false;
  }

  const firstPreference = normalizePreference(
    firstUser.partnerGenderPreference
  );

  const secondPreference = normalizePreference(
    secondUser.partnerGenderPreference
  );

  return (
    acceptsGender(firstPreference, secondUser.gender) &&
    acceptsGender(secondPreference, firstUser.gender)
  );
};

/**
 * Add user to waiting queue.
 * A socket can exist only once in the queue.
 */
export const addToQueue = (user: WaitingUser): void => {
  const exists = waitingQueue.some(
    (item) => item.socketId === user.socketId
  );

  if (exists) {
    console.log(`User already in queue: ${user.socketId}`);
    return;
  }

  waitingQueue.push({
    ...user,
    partnerGenderPreference: normalizePreference(
      user.partnerGenderPreference
    ),
  });

  console.log(`Queue: ${waitingQueue.length} user(s)`);
};

/**
 * Remove user from queue using socket ID.
 */
export const removeFromQueue = (
  socketId: string
): WaitingUser | null => {
  const index = waitingQueue.findIndex(
    (user) => user.socketId === socketId
  );

  if (index === -1) {
    return null;
  }

  const removed = waitingQueue.splice(index, 1)[0];

  console.log(`Queue: ${waitingQueue.length} user(s)`);

  return removed;
};

/**
 * Get the first compatible waiting user.
 *
 * If currentUser is supplied, mutual gender compatibility
 * is checked before returning a partner.
 *
 * The returned user is automatically removed from the queue.
 */
export const getWaitingUser = (
  type: ChatMode,
  currentUser?: WaitingUser
): WaitingUser | undefined => {
  const index = waitingQueue.findIndex((user) => {
    if (user.type !== type) {
      return false;
    }

    // Preserve legacy behavior when no current user is supplied.
    if (!currentUser) {
      return true;
    }

    return areUsersCompatible(user, currentUser);
  });

  if (index === -1) {
    return undefined;
  }

  return waitingQueue.splice(index, 1)[0];
};

/**
 * Get current queue count.
 */
export const getQueueCount = (): number => {
  return waitingQueue.length;
};

/**
 * Get all waiting users.
 */
export const getQueue = (): WaitingUser[] => {
  return [...waitingQueue];
};

/**
 * Clear the complete waiting queue.
 */
export const clearQueue = (): void => {
  waitingQueue.length = 0;

  console.log("Waiting queue cleared.");
};
