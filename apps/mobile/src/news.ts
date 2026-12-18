import type { Rows } from "./sync/engine";

/** 06: every message from every member, newest first, with a mark when I have not read it yet. */
export function toNewsItems(
  messages: Rows["messages"][],
  reads: Rows["reads"][],
  myId: string,
): { message: Rows["messages"]; isNew: boolean }[] {
  const myReads = new Map(reads.filter((read) => read.memberId === myId).map((read) => [read.roomId, read.readAt]));

  return [...messages]
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((message) => ({
      message,
      isNew: message.memberId !== myId && message.createdAt > (myReads.get(message.roomId) ?? 0),
    }));
}
