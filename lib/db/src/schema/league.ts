import { createInsertSchema } from "drizzle-zod";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { z } from "zod/v4";

export const appRoleEnum = pgEnum("app_role", ["user", "admin"]);
export const matchStatusEnum = pgEnum("match_status", [
  "scheduled",
  "live",
  "finished",
  "postponed",
  "cancelled",
]);
export const eventTypeEnum = pgEnum("match_event_type", [
  "goal",
  "yellow_card",
  "red_card",
  "substitution",
  "var",
  "penalty_missed",
  "kickoff",
  "halftime",
  "fulltime",
]);
export const updateTypeEnum = pgEnum("update_type", [
  "injury",
  "sending_off",
  "yellow_card",
  "suspension",
  "statement",
  "transfer",
  "breaking",
  "lineup",
  "result",
  "official_decision",
  "news",
  "match_update",
]);
export const dataSourceEnum = pgEnum("data_source", ["api", "manual"]);
export const syncStatusEnum = pgEnum("sync_status", [
  "running",
  "success",
  "partial",
  "failed",
]);

const auditColumns = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email"),
  displayName: text("display_name"),
  role: appRoleEnum("role").notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
  ...auditColumns,
});

export const teamsTable = pgTable(
  "teams",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    externalId: text("external_id"),
    nameAr: text("name_ar").notNull(),
    nameEn: text("name_en"),
    city: text("city"),
    stadium: text("stadium"),
    logoPath: text("logo_path"),
    description: text("description"),
    source: dataSourceEnum("source").notNull().default("api"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("teams_external_id_uidx").on(table.externalId),
    index("teams_name_ar_idx").on(table.nameAr),
  ],
);

export const playersTable = pgTable(
  "players",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    externalId: text("external_id"),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teamsTable.id, { onDelete: "restrict" }),
    nameAr: text("name_ar").notNull(),
    nameEn: text("name_en"),
    position: text("position"),
    jerseyNumber: integer("jersey_number"),
    imagePath: text("image_path"),
    source: dataSourceEnum("source").notNull().default("api"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("players_external_id_uidx").on(table.externalId),
    index("players_team_id_idx").on(table.teamId),
    index("players_name_ar_idx").on(table.nameAr),
  ],
);

export const matchesTable = pgTable(
  "matches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    externalId: text("external_id"),
    homeTeamId: uuid("home_team_id")
      .notNull()
      .references(() => teamsTable.id, { onDelete: "restrict" }),
    awayTeamId: uuid("away_team_id")
      .notNull()
      .references(() => teamsTable.id, { onDelete: "restrict" }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    round: text("round"),
    stadium: text("stadium"),
    status: matchStatusEnum("status").notNull().default("scheduled"),
    homeScore: integer("home_score"),
    awayScore: integer("away_score"),
    source: dataSourceEnum("source").notNull().default("api"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("matches_external_id_uidx").on(table.externalId),
    index("matches_scheduled_at_idx").on(table.scheduledAt),
    index("matches_status_idx").on(table.status),
  ],
);

export const matchEventsTable = pgTable(
  "match_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    externalId: text("external_id"),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matchesTable.id, { onDelete: "cascade" }),
    teamId: uuid("team_id").references(() => teamsTable.id, {
      onDelete: "set null",
    }),
    playerId: uuid("player_id").references(() => playersTable.id, {
      onDelete: "set null",
    }),
    type: eventTypeEnum("type").notNull(),
    minute: integer("minute"),
    addedMinute: integer("added_minute"),
    detail: text("detail"),
    source: dataSourceEnum("source").notNull().default("api"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("match_events_external_id_uidx").on(table.externalId),
    index("match_events_match_id_idx").on(table.matchId),
  ],
);

export const standingsTable = pgTable(
  "standings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    season: text("season").notNull(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teamsTable.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    played: integer("played").notNull().default(0),
    won: integer("won").notNull().default(0),
    drawn: integer("drawn").notNull().default(0),
    lost: integer("lost").notNull().default(0),
    goalsFor: integer("goals_for").notNull().default(0),
    goalsAgainst: integer("goals_against").notNull().default(0),
    goalDifference: integer("goal_difference").notNull().default(0),
    points: integer("points").notNull().default(0),
    source: dataSourceEnum("source").notNull().default("api"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("standings_season_team_uidx").on(table.season, table.teamId),
    index("standings_season_position_idx").on(table.season, table.position),
  ],
);

export const updatesTable = pgTable(
  "updates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: updateTypeEnum("type").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    teamId: uuid("team_id").references(() => teamsTable.id, {
      onDelete: "set null",
    }),
    playerId: uuid("player_id").references(() => playersTable.id, {
      onDelete: "set null",
    }),
    imagePath: text("image_path"),
    publishedAt: timestamp("published_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    isPublished: boolean("is_published").notNull().default(true),
    isPinned: boolean("is_pinned").notNull().default(false),
    source: dataSourceEnum("source").notNull().default("manual"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    index("updates_published_at_idx").on(table.publishedAt),
    index("updates_published_state_idx").on(
      table.isPublished,
      table.isPinned,
      table.publishedAt,
    ),
  ],
);

export const pollsTable = pgTable(
  "polls",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    question: text("question").notNull(),
    options: jsonb("options").$type<Array<{ id: string; label: string }>>().notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    isPublished: boolean("is_published").notNull().default(false),
    ...auditColumns,
  },
  (table) => [index("polls_published_idx").on(table.isPublished)],
);

export const pollVotesTable = pgTable(
  "poll_votes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    pollId: uuid("poll_id")
      .notNull()
      .references(() => pollsTable.id, { onDelete: "cascade" }),
    optionId: text("option_id").notNull(),
    voterId: uuid("voter_id").references(() => usersTable.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("poll_votes_poll_id_idx").on(table.pollId)],
);

export const apiSyncLogsTable = pgTable(
  "api_sync_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    provider: text("provider").notNull(),
    status: syncStatusEnum("status").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    recordsUpdated: integer("records_updated").notNull().default(0),
    errorMessage: text("error_message"),
    metadata: jsonb("metadata").$type<Record<string, unknown> | null>(),
  },
  (table) => [index("api_sync_logs_started_at_idx").on(table.startedAt)],
);

export const manualOverridesTable = pgTable(
  "manual_overrides",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    fieldName: text("field_name").notNull(),
    apiValue: jsonb("api_value").$type<unknown>(),
    manualValue: jsonb("manual_value").$type<unknown>(),
    isActive: boolean("is_active").notNull().default(true),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => usersTable.id, { onDelete: "restrict" }),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("manual_overrides_entity_field_uidx").on(
      table.entityType,
      table.entityId,
      table.fieldName,
    ),
    index("manual_overrides_entity_idx").on(table.entityType, table.entityId),
  ],
);

export const playerStatsTable = pgTable(
  "player_stats",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    season: text("season").notNull(),
    playerId: uuid("player_id")
      .notNull()
      .references(() => playersTable.id, { onDelete: "cascade" }),
    appearances: integer("appearances").notNull().default(0),
    goals: integer("goals").notNull().default(0),
    assists: integer("assists").notNull().default(0),
    yellowCards: integer("yellow_cards").notNull().default(0),
    redCards: integer("red_cards").notNull().default(0),
    source: dataSourceEnum("source").notNull().default("api"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("player_stats_season_player_uidx").on(
      table.season,
      table.playerId,
    ),
  ],
);

export const teamStatsTable = pgTable(
  "team_stats",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    season: text("season").notNull(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teamsTable.id, { onDelete: "cascade" }),
    matchesPlayed: integer("matches_played").notNull().default(0),
    wins: integer("wins").notNull().default(0),
    draws: integer("draws").notNull().default(0),
    losses: integer("losses").notNull().default(0),
    goalsFor: integer("goals_for").notNull().default(0),
    goalsAgainst: integer("goals_against").notNull().default(0),
    cleanSheets: integer("clean_sheets").notNull().default(0),
    source: dataSourceEnum("source").notNull().default("api"),
    apiData: jsonb("api_data").$type<Record<string, unknown> | null>(),
    ...auditColumns,
  },
  (table) => [
    uniqueIndex("team_stats_season_team_uidx").on(table.season, table.teamId),
  ],
);

export const usersRelations = relations(usersTable, ({ many }) => ({
  pollVotes: many(pollVotesTable),
  manualOverrides: many(manualOverridesTable),
}));

export const teamsRelations = relations(teamsTable, ({ many }) => ({
  players: many(playersTable),
  homeMatches: many(matchesTable, { relationName: "homeTeam" }),
  awayMatches: many(matchesTable, { relationName: "awayTeam" }),
  standings: many(standingsTable),
  events: many(matchEventsTable),
  updates: many(updatesTable),
  stats: many(teamStatsTable),
}));

export const playersRelations = relations(playersTable, ({ one, many }) => ({
  team: one(teamsTable, {
    fields: [playersTable.teamId],
    references: [teamsTable.id],
  }),
  events: many(matchEventsTable),
  updates: many(updatesTable),
  stats: many(playerStatsTable),
}));

export const matchesRelations = relations(matchesTable, ({ one, many }) => ({
  homeTeam: one(teamsTable, {
    fields: [matchesTable.homeTeamId],
    references: [teamsTable.id],
    relationName: "homeTeam",
  }),
  awayTeam: one(teamsTable, {
    fields: [matchesTable.awayTeamId],
    references: [teamsTable.id],
    relationName: "awayTeam",
  }),
  events: many(matchEventsTable),
}));

export const matchEventsRelations = relations(matchEventsTable, ({ one }) => ({
  match: one(matchesTable, {
    fields: [matchEventsTable.matchId],
    references: [matchesTable.id],
  }),
  team: one(teamsTable, {
    fields: [matchEventsTable.teamId],
    references: [teamsTable.id],
  }),
  player: one(playersTable, {
    fields: [matchEventsTable.playerId],
    references: [playersTable.id],
  }),
}));

export const standingsRelations = relations(standingsTable, ({ one }) => ({
  team: one(teamsTable, {
    fields: [standingsTable.teamId],
    references: [teamsTable.id],
  }),
}));

export const updatesRelations = relations(updatesTable, ({ one }) => ({
  team: one(teamsTable, {
    fields: [updatesTable.teamId],
    references: [teamsTable.id],
  }),
  player: one(playersTable, {
    fields: [updatesTable.playerId],
    references: [playersTable.id],
  }),
}));

export const pollsRelations = relations(pollsTable, ({ many }) => ({
  votes: many(pollVotesTable),
}));

export const pollVotesRelations = relations(pollVotesTable, ({ one }) => ({
  poll: one(pollsTable, {
    fields: [pollVotesTable.pollId],
    references: [pollsTable.id],
  }),
  voter: one(usersTable, {
    fields: [pollVotesTable.voterId],
    references: [usersTable.id],
  }),
}));

export const manualOverridesRelations = relations(
  manualOverridesTable,
  ({ one }) => ({
    createdByUser: one(usersTable, {
      fields: [manualOverridesTable.createdBy],
      references: [usersTable.id],
    }),
  }),
);

export const playerStatsRelations = relations(playerStatsTable, ({ one }) => ({
  player: one(playersTable, {
    fields: [playerStatsTable.playerId],
    references: [playersTable.id],
  }),
}));

export const teamStatsRelations = relations(teamStatsTable, ({ one }) => ({
  team: one(teamsTable, {
    fields: [teamStatsTable.teamId],
    references: [teamsTable.id],
  }),
}));

export const insertTeamSchema = createInsertSchema(teamsTable);
export const insertPlayerSchema = createInsertSchema(playersTable);
export const insertMatchSchema = createInsertSchema(matchesTable);
export const insertMatchEventSchema = createInsertSchema(matchEventsTable);
export const insertStandingSchema = createInsertSchema(standingsTable);
export const insertUpdateSchema = createInsertSchema(updatesTable);
export const insertPollSchema = createInsertSchema(pollsTable);
export const insertPollVoteSchema = createInsertSchema(pollVotesTable);
export const insertManualOverrideSchema = createInsertSchema(manualOverridesTable);
export const insertPlayerStatsSchema = createInsertSchema(playerStatsTable);
export const insertTeamStatsSchema = createInsertSchema(teamStatsTable);

export type User = typeof usersTable.$inferSelect;
export type Team = typeof teamsTable.$inferSelect;
export type Player = typeof playersTable.$inferSelect;
export type Match = typeof matchesTable.$inferSelect;
export type MatchEvent = typeof matchEventsTable.$inferSelect;
export type Standing = typeof standingsTable.$inferSelect;
export type LeagueUpdate = typeof updatesTable.$inferSelect;
export type Poll = typeof pollsTable.$inferSelect;
export type PollVote = typeof pollVotesTable.$inferSelect;
export type ApiSyncLog = typeof apiSyncLogsTable.$inferSelect;
export type ManualOverride = typeof manualOverridesTable.$inferSelect;
export type PlayerStats = typeof playerStatsTable.$inferSelect;
export type TeamStats = typeof teamStatsTable.$inferSelect;

export const seasonSchema = z.string().min(4).max(20);