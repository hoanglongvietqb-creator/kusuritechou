import type { Phone, Source, Text } from "@/lib/guide/types";
import type { Prefecture } from "@/lib/profile";

export type CityEvent = {
  name: Text;
  /** 1 to 12, the month it usually starts in. */
  month: number;
  /** When and where, in words. */
  note: Text;
  url: string;
};

export type CityGuide = {
  id: string;
  prefecture: Prefecture;
  /** As in lib/kanto-cities.json, which is what a typed city is matched to. */
  ja: string;
  name: Text;
  lead: Text;
  /** Where foreigners can ask; the person's own first stop. */
  help: (Phone & { place: Text })[];
  /** Offices, rubbish, hazard map, classes: the city's own pages. */
  links: Source[];
  tips: Text[];
  events: CityEvent[];
  history: Text[];
  food: Text[];
  sources: Source[];
};
