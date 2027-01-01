import {
  pgTable,
  text,
  timestamp,
  integer,
  real,
  jsonb,
  uuid,
  primaryKey,
  date,
  uniqueIndex,
  boolean,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";
import type { Locale, ModuleId, Prefecture } from "../profile";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  passwordHash: text("password_hash"),
  status: text("status").$type<UserStatus>().notNull().default("active"),
  /** Set while the account still has a password chosen by an admin. */
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  /** Raised to end every session issued before. */
  sessionVersion: integer("session_version").notNull().default(0),
  lastLoginAt: timestamp("last_login_at", { mode: "date" }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ]
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

/** What the app is personalised by; see lib/profile.ts. */
export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  locale: text("locale").$type<Locale>().notNull().default("ja"),
  prefecture: text("prefecture").$type<Prefecture>(),
  city: text("city"),
  homeStation: text("home_station"),
  workStation: text("work_station"),
  leaveHomeAt: text("leave_home_at"),
  likes: jsonb("likes").$type<string[]>().notNull().default([]),
  avoids: jsonb("avoids").$type<string[]>().notNull().default([]),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  /** Cards on the home screen, in order. */
  modules: jsonb("modules").$type<ModuleId[]>().notNull().default([]),
  /** Things the assistant was told to remember. */
  notes: jsonb("notes").$type<string[]>().notNull().default([]),
  onboardedAt: timestamp("onboarded_at", { mode: "date" }),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

/** One row per skill and day practised. */
export const skillPractices = pgTable(
  "skill_practices",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skill: text("skill").notNull(),
    day: date("day", { mode: "string" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.skill, t.day] })]
);

/** One row per ticked thing to do; see lib/guide/situations.ts. */
export const guideChecks = pgTable(
  "guide_checks",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    todo: text("todo").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.todo] })]
);

/** Trains the person usually takes; see lib/trips.ts. */
export const savedTrips = pgTable("saved_trips", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  from: text("from_station").notNull(),
  to: text("to_station").notNull(),
  trainAt: text("train_at").notNull(),
  walkMinutes: integer("walk_minutes").notNull(),
  weekdays: jsonb("weekdays").$type<number[]>().notNull(),
  remind: boolean("remind").notNull().default(true),
  /** The day of leaving that was last announced. */
  remindedFor: date("reminded_for", { mode: "string" }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

/** Rubbish collection as printed on the local calendar; see lib/garbage.ts. */
export const garbageDays = pgTable("garbage_days", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  weekdays: jsonb("weekdays").$type<number[]>().notNull(),
  weeks: jsonb("weeks").$type<number[]>().notNull().default([]),
  remind: boolean("remind").notNull().default(true),
  /** The collection day that was last announced. */
  remindedFor: date("reminded_for", { mode: "string" }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

/** Things to do by a day, mostly read from a letter or bill. */
export const reminders = pgTable("reminders", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  dueOn: date("due_on", { mode: "string" }).notNull(),
  /** The reminding day (see lib/reminders.ts) that was last announced. */
  remindedFor: date("reminded_for", { mode: "string" }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

/** Restaurants the person wrote down. */
export const savedPlaces = pgTable("saved_places", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  area: text("area"),
  note: text("note"),
  /** 1 to 5 once visited; null while it is only a wish. */
  rating: integer("rating"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export const medications = pgTable("medications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  scheduleTimes: jsonb("schedule_times").$type<string[]>().notNull().default([]),
  foodTiming: text("food_timing")
    .$type<"before_meal" | "after_meal" | "empty_stomach" | "any">()
    .notNull()
    .default("any"),
  contraindications: text("contraindications"),
  // Days it is taken, see lib/med-schedule.ts. All null = every day.
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  weekdays: jsonb("weekdays").$type<number[]>(),
  intervalDays: integer("interval_days"),
  // Earlier schedules, oldest first, so history is judged by what applied then.
  pastSchedules: jsonb("past_schedules")
    .$type<PastSchedule[]>()
    .notNull()
    .default([]),
  // Stock at stockCountedAt; what is left is derived from the doses since.
  stockCount: real("stock_count"),
  stockCountedAt: timestamp("stock_counted_at", { mode: "date" }),
  unitsPerDose: real("units_per_dose").notNull().default(1),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export const medLogs = pgTable(
  "med_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    medicationId: uuid("medication_id")
      .notNull()
      .references(() => medications.id, { onDelete: "cascade" }),
    takenAt: timestamp("taken_at", { mode: "date" }).notNull(),
    // The scheduled dose this log covers; null for logs made before slots existed.
    slotDate: date("slot_date", { mode: "string" }),
    slotTime: text("slot_time"),
    // "skipped": deliberately not taken; takenAt is then when that was recorded.
    status: text("status").$type<DoseLogStatus>().notNull().default("taken"),
  },
  (t) => [
    uniqueIndex("med_logs_medication_slot_idx").on(
      t.medicationId,
      t.slotDate,
      t.slotTime
    ),
  ]
);

export const doseSnoozes = pgTable(
  "dose_snoozes",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    medicationId: uuid("medication_id")
      .notNull()
      .references(() => medications.id, { onDelete: "cascade" }),
    slotDate: date("slot_date", { mode: "string" }).notNull(),
    slotTime: text("slot_time").notNull(),
    until: timestamp("until", { mode: "date", withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.medicationId, t.slotDate, t.slotTime] })]
);

export const hydrationSettings = pgTable(
  "hydration_settings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dailyGoalMl: integer("daily_goal_ml").notNull().default(2000),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("hydration_settings_user_idx").on(t.userId)]
);

export const hydrationLogs = pgTable("hydration_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  amountMl: integer("amount_ml").notNull(),
  loggedAt: timestamp("logged_at", { mode: "date" }).notNull(),
});

export const foodPresets = pgTable("food_presets", {
  id: uuid("id").primaryKey().defaultRandom(),
  nameJa: text("name_ja").notNull(),
  calories: integer("calories").notNull(),
  category: text("category"),
});

export const userFoodItems = pgTable(
  "user_food_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    nameJa: text("name_ja").notNull(),
    normalizedName: text("normalized_name").notNull().default(""),
    calories: integer("calories").notNull(),
    kind: text("kind").$type<"food" | "drink">().notNull().default("food"),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("user_food_items_user_normalized_idx").on(
      t.userId,
      t.normalizedName
    ),
  ]
);

export const userNutritionProfiles = pgTable(
  "user_nutrition_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    gender: text("gender").$type<Gender>().notNull().default("other"),
    birthYear: integer("birth_year").notNull().default(1990),
    heightCm: integer("height_cm").notNull().default(170),
    weightKg: integer("weight_kg").notNull().default(65),
    activityLevel: text("activity_level")
      .$type<ActivityLevel>()
      .notNull()
      .default("sedentary"),
    goalType: text("goal_type").$type<GoalType>().notNull().default("maintain"),
    dailyCalorieGoal: integer("daily_calorie_goal").notNull().default(2000),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("user_nutrition_profiles_user_idx").on(t.userId)]
);

export const mealLogs = pgTable("meal_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  presetId: uuid("preset_id").references(() => foodPresets.id, {
    onDelete: "set null",
  }),
  userFoodItemId: uuid("user_food_item_id").references(() => userFoodItems.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  calories: integer("calories").notNull(),
  source: text("source").$type<MealLogSource>().notNull().default("manual"),
  loggedAt: timestamp("logged_at", { mode: "date" }).notNull(),
});

export const aiReports = pgTable(
  "ai_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reportDate: date("report_date", { mode: "string" }).notNull(),
    result: jsonb("result").$type<AiReportResult>().notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("ai_reports_user_date_idx").on(t.userId, t.reportDate)]
);

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("password_reset_tokens_hash_idx").on(t.tokenHash)]
);

export const authRateLimits = pgTable("auth_rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { mode: "date", withTimezone: true }).notNull(),
});

export const aiPeriodReports = pgTable(
  "ai_period_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    periodType: text("period_type").$type<"week" | "month">().notNull(),
    periodEndDate: date("period_end_date", { mode: "string" }).notNull(),
    result: jsonb("result").$type<AiPeriodReportResult>().notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("ai_period_reports_user_period_idx").on(
      t.userId,
      t.periodType,
      t.periodEndDate
    ),
  ]
);

export const notificationPreferences = pgTable(
  "notification_preferences",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    emailReminders: boolean("email_reminders").notNull().default(true),
    pushReminders: boolean("push_reminders").notNull().default(true),
    preDoseEnabled: boolean("pre_dose_enabled").notNull().default(true),
    overdueEnabled: boolean("overdue_enabled").notNull().default(true),
    quietHoursStart: text("quiet_hours_start"),
    quietHoursEnd: text("quiet_hours_end"),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("notification_preferences_user_idx").on(t.userId)]
);

export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("push_subscriptions_endpoint_idx").on(t.endpoint)]
);

export const notificationDeliveries = pgTable(
  "notification_deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<NotificationType>().notNull(),
    medicationId: uuid("medication_id").references(() => medications.id, {
      onDelete: "cascade",
    }),
    slotTime: text("slot_time").notNull(),
    channel: text("channel").$type<NotificationChannel>().notNull(),
    bucketKey: text("bucket_key").notNull().default(""),
    sentAt: timestamp("sent_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("notification_deliveries_dedupe_idx").on(
      t.userId,
      t.type,
      t.medicationId,
      t.slotTime,
      t.channel,
      t.bucketKey
    ),
  ]
);

export const nutritionArticles = pgTable(
  "nutrition_articles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    titleJa: text("title_ja").notNull(),
    bodyMd: text("body_md").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("nutrition_articles_slug_idx").on(t.slug)]
);

export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: text("role").$type<"user" | "assistant">().notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export type AiReportResult = {
  supplements: { title: string; detail: string }[];
  limits: { title: string; detail: string }[];
  medicationSafety: { title: string; detail: string }[];
};

export type AiPeriodReportResult = AiReportResult & {
  hydrationInsights?: { title: string; detail: string }[];
  dietInsights?: { title: string; detail: string }[];
};

export type UserStatus = "active" | "disabled";

export type PastSchedule = {
  /** When it was replaced (ISO) */
  until: string;
  scheduleTimes: string[];
  startDate: string | null;
  endDate: string | null;
  weekdays: number[] | null;
  intervalDays: number | null;
};

export type DoseLogStatus = "taken" | "skipped";

export type FoodItemKind = "food" | "drink";

export type MealLogSource = "photo" | "preset" | "manual";

export type Gender = "male" | "female" | "other";

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active";

export type GoalType = "maintain" | "lose" | "gain";

export type FoodTiming = "before_meal" | "after_meal" | "empty_stomach" | "any";

export type NotificationType = "pre_dose" | "overdue_hourly" | "low_stock";

export type NotificationChannel = "email" | "push";
