import type { Rows } from "./sync/engine";

/** For 06: the newest message from each admin, with a mark when I have not read it yet. */
export function kabarItems(
  messages: Rows["messages"][],
  members: Rows["members"][],
  reads: Rows["reads"][],
  myId: string,
): { message: Rows["messages"]; isNew: boolean }[] {
  const admins = new Set(members.filter((member) => member.role === "admin").map((member) => member.id));
  const myReads = new Map(reads.filter((read) => read.memberId === myId).map((read) => [read.roomId, read.readAt]));

  return messages
    .filter((message) => admins.has(message.memberId))
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((message) => ({
      message,
      isNew: message.memberId !== myId && message.createdAt > (myReads.get(message.roomId) ?? 0),
    }));
}
