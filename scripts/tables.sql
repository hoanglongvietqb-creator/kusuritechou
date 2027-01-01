-- Run by scripts/create-tables.ts on every production deploy. Only ever adds what is
-- missing; never change or drop anything here.
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  locale text NOT NULL DEFAULT 'ja',
  prefecture text,
  city text,
  home_station text,
  work_station text,
  leave_home_at text,
  likes jsonb NOT NULL DEFAULT '[]',
  avoids jsonb NOT NULL DEFAULT '[]',
  skills jsonb NOT NULL DEFAULT '[]',
  modules jsonb NOT NULL DEFAULT '[]',
  notes jsonb NOT NULL DEFAULT '[]',
  onboarded_at timestamp,
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS skill_practices (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill text NOT NULL,
  day date NOT NULL,
  PRIMARY KEY (user_id, skill, day)
);

CREATE TABLE IF NOT EXISTS saved_trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  from_station text NOT NULL,
  to_station text NOT NULL,
  train_at text NOT NULL,
  walk_minutes integer NOT NULL,
  weekdays jsonb NOT NULL,
  remind boolean NOT NULL DEFAULT true,
  reminded_for date,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS garbage_days (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  weekdays jsonb NOT NULL,
  weeks jsonb NOT NULL DEFAULT '[]',
  remind boolean NOT NULL DEFAULT true,
  reminded_for date,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saved_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  area text,
  note text,
  rating integer,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  due_on date NOT NULL,
  reminded_for date,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS guide_checks (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  todo text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, todo)
);
