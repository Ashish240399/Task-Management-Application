import { Response } from "express";
import { subscribeToTaskEvents } from "../events/task-event-bus";
import { AuthRequest } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/async-handler";
import { canAccessResource } from "../utils/admin";

export const streamEventsHandler = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const auth = req.user!;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const sendEvent = (data: unknown) => {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    sendEvent({ type: "connected", message: "SSE connection established" });

    const unsubscribe = subscribeToTaskEvents((event) => {
      if (canAccessResource(auth, event.userId)) {
        sendEvent(event);
      }
    });

    const heartbeat = setInterval(() => {
      res.write(": heartbeat\n\n");
    }, 30000);

    req.on("close", () => {
      clearInterval(heartbeat);
      unsubscribe();
      res.end();
    });
  },
);
