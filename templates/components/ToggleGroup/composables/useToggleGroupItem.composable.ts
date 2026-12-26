import {
  computed,
  inject,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
} from "vue";
import {
  MATCHA_TOGGLE_GROUP_KEY,
  type MtToggleGroupContext,
  type MtToggleGroupItemValue,
} from "../ToggleGroup.types";

export interface UseToggleGroupItemOptions {
  value: MaybeRefOrGetter<MtToggleGroupItemValue | undefined>;
  disabled?: MaybeRefOrGetter<boolean | undefined>;
}

export interface MtToggleGroupItemAttrs {
  role?: "radio";
  "aria-checked"?: boolean;
  "aria-pressed"?: boolean;
  "data-roving-item"?: "";
  "data-disabled"?: "";
}

export interface UseToggleGroupItemReturn {
  group: MtToggleGroupContext | null;
  inGroup: ComputedRef<boolean>;
  pressed: ComputedRef<boolean>;
  disabled: ComputedRef<boolean>;
  itemAttrs: ComputedRef<MtToggleGroupItemAttrs>;
  toggle: () => void;
}

export const useToggleGroupItem = (
  options: UseToggleGroupItemOptions,
): UseToggleGroupItemReturn => {
  const group = inject(MATCHA_TOGGLE_GROUP_KEY, null);

  const inGroup = computed(
    () => group !== null && toValue(options.value) !== undefined,
  );

  const pressed = computed(() => {
    const value = toValue(options.value);

    if (!group || value === undefined) return false;

    return group.isPressed(value);
  });

  const disabled = computed(
    () => Boolean(toValue(options.disabled)) || Boolean(group?.disabled.value),
  );

  const itemAttrs = computed<MtToggleGroupItemAttrs>(() => {
    if (!inGroup.value) return {};

    const roving: MtToggleGroupItemAttrs = {
      "data-roving-item": "",
      "data-disabled": disabled.value ? "" : undefined,
    };

    if (group?.type.value === "single") {
      return { ...roving, role: "radio", "aria-checked": pressed.value };
    }

    return { ...roving, "aria-pressed": pressed.value };
  });

  const toggle = () => {
    const value = toValue(options.value);

    if (!group || value === undefined || disabled.value) return;

    group.toggle(value);
  };

  return { group, inGroup, pressed, disabled, itemAttrs, toggle };
};
