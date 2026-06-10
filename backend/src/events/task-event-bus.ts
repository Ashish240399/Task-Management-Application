import { EventEmitter } from "events";
import { TaskEventPayload } from "../types";

const EVENT_CHANNEL = "task-event";
const emitter = new EventEmitter();

export type TaskEventListener = (event: TaskEventPayload) => void;

export const publishTaskEvent = (event: TaskEventPayload): void => {
  emitter.emit(EVENT_CHANNEL, event);
};

export const subscribeToTaskEvents = (
  listener: TaskEventListener,
): (() => void) => {
  emitter.on(EVENT_CHANNEL, listener);

  return () => {
    emitter.off(EVENT_CHANNEL, listener);
  };
};
