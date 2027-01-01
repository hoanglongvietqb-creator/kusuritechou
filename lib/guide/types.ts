import type { Locale } from "@/lib/profile";

export type Text = Record<Locale, string>;

/** An official page. */
export type Source = { name: Text; url: string };

export type Phone = { name: Text; number: string; hours: Text };

export const TOPICS = ["papers", "money", "health", "home", "daily", "safety"] as const;
export type Topic = (typeof TOPICS)[number];

export type Article = {
  id: string;
  topic: Topic;
  title: Text;
  lead: Text;
  sections: { title: Text; points: Text[] }[];
  phones?: Phone[];
  /** Pages the facts were read on, at CHECKED_ON. */
  sources: Source[];
  /** Official pages worth opening that were not read for this text. */
  more?: Source[];
};

export type Todo = {
  /** Saved when ticked, so it must never change or be used twice. */
  id: string;
  title: Text;
  /** The legal or usual deadline, in words: it depends on the person's own date. */
  due?: Text;
  article?: string;
};

export type Situation = { id: string; title: Text; lead: Text; todos: Todo[] };
