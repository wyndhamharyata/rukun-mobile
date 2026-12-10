import type { Rows } from "./sync/engine";

export type RoomCard = {
  room: Rows["rooms"];
  newest?: { sender: string; body: string; createdAt: number };
  unread: number;
};

const SENDER_ME = "Anda";

/** One card per room for 04: the newest message and the count of other members' unread messages. */
export function toRoomCards(
  rooms: Rows["rooms"][],
  messages: Rows["messages"][],
  reads: Rows["reads"][],
  members: Rows["members"][],
  meId: string,
): RoomCard[] {
  const names = new Map(members.map((member) => [member.id, member.name]));
  const myReads = new Map(reads.filter((read) => read.memberId === meId).map((read) => [read.roomId, read.readAt]));
  const ordered = [...rooms].sort((a, b) => a.createdAt - b.createdAt || a.color - b.color);

  return ordered.map((room) => {
    const inRoom = messages.filter((message) => message.roomId === room.id);
    const newest = inRoom.reduce<Rows["messages"] | undefined>(
      (last, message) => (!last || message.createdAt > last.createdAt ? message : last),
      undefined,
    );
    const readAt = myReads.get(room.id) ?? 0;
    const unread = inRoom.filter((message) => message.memberId !== meId && message.createdAt > readAt).length;

    return {
      room,
      newest: newest
        ? {
            sender: newest.memberId === meId ? SENDER_ME : (names.get(newest.memberId) ?? ""),
            body: newest.body,
            createdAt: newest.createdAt,
          }
        : undefined,
      unread,
    };
  });
}
