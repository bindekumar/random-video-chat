
export type ChatMode = "text" | "video";

export type WaitingUser = {
  userId: string;
  username: string;
  socketId: string;
  isGuest: boolean;
  gender: string;
  type: ChatMode;
};

const waitingQueue: WaitingUser[] = [];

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

  waitingQueue.push(user);

  console.log(
    `Queue: ${waitingQueue.length} user(s)`
  );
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

  console.log(
    `Queue: ${waitingQueue.length} user(s)`
  );

  return removed;
};

/**
 * Get the first waiting user for the requested chat mode.
 * The returned user is automatically removed from the queue.
 */
export const getWaitingUser = (
  type: ChatMode
): WaitingUser | undefined => {
  const index = waitingQueue.findIndex(
    (user) => user.type === type
  );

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
