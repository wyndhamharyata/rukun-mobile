import assert from "node:assert/strict";
import { test } from "node:test";
import type { Rows } from "./sync/engine.ts";
import { toRoomCards } from "./room-cards.ts";

test("given messages and a read marker, each room shows its newest message and counts only others' unread messages", () => {
  const rooms: Rows["rooms"][] = [
    { id: "b", familyId: "f", name: "kucing", color: 2, version: 2, createdAt: 20 },
    { id: "a", familyId: "f", name: "acara-keluarga", color: 0, version: 1, createdAt: 10 },
  ];
  const messages: Rows["messages"][] = [
    { id: "1", familyId: "f", roomId: "a", memberId: "sari", body: "Sudah dibaca.", version: 3, createdAt: 50 },
    {
      id: "2",
      familyId: "f",
      roomId: "a",
      memberId: "me",
      body: "Kontrol dokter Bapak hari Selasa.",
      version: 4,
      createdAt: 150,
    },
    {
      id: "3",
      familyId: "f",
      roomId: "a",
      memberId: "sari",
      body: "Ibu ulang tahun Sabtu ini kan?",
      version: 5,
      createdAt: 300,
    },
  ];
  const reads: Rows["reads"][] = [{ familyId: "f", roomId: "a", memberId: "me", readAt: 100, version: 6 }];
  const members: Rows["members"][] = [
    {
      id: "me",
      familyId: "f",
      userId: "u1",
      name: "Laras",
      initials: "L",
      color: 0,
      role: "admin",
      display: "standard",
      noApp: false,
      whatsapp: null,
      version: 7,
      createdAt: 1,
    },
    {
      id: "sari",
      familyId: "f",
      userId: null,
      name: "Sari",
      initials: "S",
      color: 1,
      role: "member",
      display: "standard",
      noApp: false,
      whatsapp: null,
      version: 8,
      createdAt: 2,
    },
  ];

  const cards = toRoomCards(rooms, messages, reads, members, "me");

  assert.deepEqual(
    cards.map((card) => card.room.id),
    ["a", "b"],
  );
  assert.deepEqual(cards[0].newest, { sender: "Sari", body: "Ibu ulang tahun Sabtu ini kan?", createdAt: 300 });
  assert.equal(cards[0].unread, 1);
  assert.equal(cards[1].newest, undefined);
  assert.equal(cards[1].unread, 0);
});
