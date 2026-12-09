import type { RunLog } from "@hearty22/deckbound-engine";
import {
  index,
  integer,
  jsonb,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const players = pgTable(
  "players",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    nickname: varchar("nickname", { length: 24 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("players_nickname_unique").on(table.nickname)],
);

export const runs = pgTable(
  "runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    playerId: uuid("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    seed: varchar("seed", { length: 64 }).notNull(),
    engineVersion: varchar("engine_version", { length: 16 }).notNull(),
    score: integer("score").notNull(),
    status: varchar("status", { length: 16 }).notNull(),
    act: integer("act").notNull().default(1),
    totalChipsEarned: integer("total_chips_earned").notNull(),
    deckSize: integer("deck_size").notNull(),
    roomsCleared: integer("rooms_cleared").notNull(),
    relics: integer("relics").notNull(),
    log: jsonb("log").$type<RunLog>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("runs_score_index").on(table.score.desc()),
    uniqueIndex("runs_player_seed_unique").on(table.playerId, table.seed),
  ],
);
