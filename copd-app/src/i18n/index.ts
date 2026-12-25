import { en, type Strings } from "./en";
import { es } from "./es";
import { hi } from "./hi";
import type { Lang } from "../core/types";
export const LANGS: { id: Lang; label: string }[] = [{ id: "en", label: "English" }, { id: "es", label: "Español" }, { id: "hi", label: "हिन्दी" }];
export const strings: Record<Lang, Strings> = { en, es, hi };
export const LOCALE: Record<Lang, string | undefined> = { en: undefined, es: "es", hi: "hi-IN" };
export type { Strings };
