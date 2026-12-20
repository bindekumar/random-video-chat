
import express, { Express, Request, Response } from "express";
import cors from "cors";

import { getLiveStats } from "./socket/liveStats";
import { getQueue, getQueueCount } from "./socket/queue";
import { getOnlineUsers } from "./socket/users";

const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Internal API Authentication
function verifyInternalSecret(req: Request, res: Response): boolean {
  const secret = process.env.INTERNAL_STATS_SECRET;
  const incomingSecret = req.headers["x-internal-secret"];

  if (secret && incomingSecret !== secret) {
    res.status(403).json({
      success: false,
      message: "Forbidden",
    });

    return false;
  }

  return true;
}

// Health Check
app.get("/", (_req: Request, res: Response) => {
  res.status(200).send("Express Server is Running");
});

// Existing Internal Stats Endpoint
app.get("/internal/stats", (req: Request, res: Response) => {
  if (!verifyInternalSecret(req, res)) return;

  const stats = getLiveStats(getQueueCount());

  res.status(200).json({
    success: true,
    stats,
  });
});

// Live Activity Endpoint
app.get("/internal/activity", (req: Request, res: Response) => {
  if (!verifyInternalSecret(req, res)) return;

  const queue = getQueue();
  const onlineUsers = getOnlineUsers();

  const stats = getLiveStats(queue.length);

  const waitingUsers = queue.map((user) => ({
    username: user.username,
    userId: user.isGuest ? "Guest" : user.userId,
    socketId: user.socketId,
    userType: user.isGuest ? "Guest" : "Registered",
    chatMode: user.type,
  }));

  const registeredUsers = onlineUsers.map((user) => ({
    userId: user.userId,
    username: user.username,
    socketId: user.socketId,
    userType: "Registered",
  }));

  res.status(200).json({
    success: true,
    stats: {
      ...stats,
      onlineRegisteredUsers: onlineUsers.length,
      waitingGuests: queue.filter((user) => user.isGuest).length,
      waitingRegisteredUsers: queue.filter((user) => !user.isGuest).length,
      videoQueue: queue.filter((user) => user.type === "video").length,
      textQueue: queue.filter((user) => user.type === "text").length,
    },
    registeredUsers,
    waitingUsers,
  });
});

export default app;
