import type {
  MtDirection,
  MtMessages,
  MtReducedMotion,
} from "~/composables";

export interface MtConfigProviderProps {
  /** Locale for dates and numbers, e.g. "pl-PL". Defaults to the parent provider, then "en-US". */
  locale?: string;
  /** Text overrides by component, e.g. `{ modal: { close: "Zamknij" } }`. Merged with the parent provider. */
  messages?: MtMessages;
  /** Text direction for components. Does not set the `dir` attribute on `<html>`. Defaults to the parent provider, then "ltr". */
  dir?: MtDirection;
  /** "user" follows the system setting, "always" reduces motion, "never" keeps it. Defaults to the parent provider, then "user". */
  reducedMotion?: MtReducedMotion;
}
