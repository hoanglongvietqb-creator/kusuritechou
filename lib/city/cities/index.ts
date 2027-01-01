import { chiba } from "@/lib/city/cities/chiba";
import { edogawa } from "@/lib/city/cities/edogawa";
import { isesaki } from "@/lib/city/cities/isesaki";
import { kawaguchi } from "@/lib/city/cities/kawaguchi";
import { shinjuku } from "@/lib/city/cities/shinjuku";
import { tsukuba } from "@/lib/city/cities/tsukuba";
import { utsunomiya } from "@/lib/city/cities/utsunomiya";
import { yokohama } from "@/lib/city/cities/yokohama";
import type { CityGuide } from "@/lib/city/types";

/**
 * Every phone number, hour, price and date was read on the official pages that
 * a city links to, on this day. Read them again before moving the date. A date
 * of a past year is written with its year; never work out the next one from it.
 */
export const CITY_CHECKED_ON = "2027-01-01";

export const CITY_GUIDES: CityGuide[] = [
  shinjuku,
  edogawa,
  yokohama,
  kawaguchi,
  chiba,
  tsukuba,
  utsunomiya,
  isesaki,
];
