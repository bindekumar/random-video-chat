import express, { Express, Request, Response } from "express";
import cors from "cors";
import { getLiveStats } from "./socket/liveStats";
import { getQueueCount } from "./socket/queue";

const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get("/", (_req: Request, res: Response) => {
  res.status(200).send("Express Server is Running");
});

// Internal Stats Endpoint for Next.js Admin API
app.get("/internal/stats", (req: Request, res: Response) => {
  const secret = process.env.INTERNAL_STATS_SECRET;
  const incomingSecret = req.headers["x-internal-secret"];

  if (secret && incomingSecret !== secret) {
    res.status(403).json({ success: false, message: "Forbidden" });
    return;
  }

  const stats = getLiveStats(getQueueCount());
  res.status(200).json({ success: true, stats });
});

export default app;