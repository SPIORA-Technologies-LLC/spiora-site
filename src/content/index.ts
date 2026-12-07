import type { Locale } from "@/i18n/config";
import { publication } from "./claims";
import { demoCase as enDemoCase } from "./en/demo-case";
import { devices as enDevices } from "./en/devices";
import { copy as enCopy } from "./en/site";
import { implementation as enImplementation, story as enStory } from "./en/story";
import { demoCase as ruDemoCase } from "./ru/demo-case";
import { devices as ruDevices } from "./ru/devices";
import { copy as ruCopy } from "./ru/site";
import { implementation as ruImplementation, story as ruStory } from "./ru/story";
import { typographRu } from "./typography";

/** Same shape as the English copy, with every string literal widened to `string`. */
export type Widen<T> = T extends string
  ? string
  : T extends number | boolean
    ? T
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : { readonly [K in keyof T]: Widen<T[K]> };

export type SiteCopy = Widen<typeof enCopy>;
export type StoryCopy = Widen<typeof enStory>;
export type DemoCaseCopy = Widen<typeof enDemoCase>;
export type ImplementationCopy = Widen<typeof enImplementation>;
export type DevicesCopy = Widen<typeof enDevices>;

export type Dictionary = {
  locale: Locale;
  copy: SiteCopy;
  story: StoryCopy;
  demoCase: DemoCaseCopy;
  devices: DevicesCopy;
  implementation: ImplementationCopy["fallback"] | ImplementationCopy["confirmed"];
};

const dictionaries: Record<Locale, Omit<Dictionary, "implementation"> & { allImplementation: ImplementationCopy }> = {
  en: { locale: "en", copy: enCopy, story: enStory, demoCase: enDemoCase, devices: enDevices, allImplementation: enImplementation },
  ru: {
    locale: "ru",
    copy: typographRu(ruCopy),
    story: typographRu(ruStory),
    demoCase: typographRu(ruDemoCase),
    devices: typographRu(ruDevices),
    allImplementation: typographRu(ruImplementation),
  },
};

export function getDictionary(locale: Locale): Dictionary {
  const { allImplementation, ...rest } = dictionaries[locale];
  return {
    ...rest,
    implementation: publication.confirmedImplementation ? allImplementation.confirmed : allImplementation.fallback,
  };
}
