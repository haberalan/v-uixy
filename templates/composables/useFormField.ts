import {
  computed,
  inject,
  onScopeDispose,
  provide,
  ref,
  toValue,
  useId,
  watch,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from "vue";
import type { MtSize } from "~/types/field";

export interface MtFieldContext {
  id: ComputedRef<string>;
  labelId: ComputedRef<string>;
  descriptionId: ComputedRef<string>;
  errorId: ComputedRef<string>;
  describedBy: ComputedRef<string | undefined>;
  hasLabel: ComputedRef<boolean>;
  invalid: ComputedRef<boolean>;
  required: ComputedRef<boolean>;
  disabled: ComputedRef<boolean>;
  size: ComputedRef<MtSize>;
  setControlId: (owner: string, id: string | undefined) => void;
}

export interface CreateFieldContextOptions {
  id?: MaybeRefOrGetter<string | undefined>;
  hasLabel?: MaybeRefOrGetter<boolean | undefined>;
  hasDescription?: MaybeRefOrGetter<boolean | undefined>;
  hasError?: MaybeRefOrGetter<boolean | undefined>;
  invalid?: MaybeRefOrGetter<boolean | undefined>;
  required?: MaybeRefOrGetter<boolean | undefined>;
  disabled?: MaybeRefOrGetter<boolean | undefined>;
  size?: MaybeRefOrGetter<MtSize | undefined>;
}

export interface UseFormFieldOptions {
  id?: MaybeRefOrGetter<string | undefined>;
  invalid?: MaybeRefOrGetter<boolean | undefined>;
  required?: MaybeRefOrGetter<boolean | undefined>;
  disabled?: MaybeRefOrGetter<boolean | undefined>;
  describedBy?: MaybeRefOrGetter<string | undefined>;
  labelledBy?: boolean;
}

export interface MtFieldAriaAttrs {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
  "aria-labelledby"?: string;
}

export interface UseFormFieldReturn {
  field: MtFieldContext | null;
  id: ComputedRef<string>;
  labelId: ComputedRef<string | undefined>;
  describedBy: ComputedRef<string | undefined>;
  invalid: ComputedRef<boolean>;
  required: ComputedRef<boolean>;
  disabled: ComputedRef<boolean>;
  size: ComputedRef<MtSize | undefined>;
  ariaAttrs: ComputedRef<MtFieldAriaAttrs>;
}

export const MATCHA_FIELD_KEY: InjectionKey<MtFieldContext | null> =
  Symbol("MtField");

const joinIds = (...ids: (string | undefined)[]): string | undefined =>
  ids.filter(Boolean).join(" ") || undefined;

export function createFieldContext(
  options: CreateFieldContextOptions = {},
): MtFieldContext {
  const baseId = useId();
  const controls = ref<{ owner: string; id: string }[]>([]);

  const id = computed(
    () =>
      controls.value.at(-1)?.id ?? toValue(options.id) ?? `${baseId}-control`,
  );
  const labelId = computed(() => `${baseId}-label`);
  const descriptionId = computed(() => `${baseId}-description`);
  const errorId = computed(() => `${baseId}-error`);

  const describedBy = computed(() =>
    joinIds(
      toValue(options.hasDescription) ? descriptionId.value : undefined,
      toValue(options.hasError) ? errorId.value : undefined,
    ),
  );

  return {
    id,
    labelId,
    descriptionId,
    errorId,
    describedBy,
    hasLabel: computed(() => Boolean(toValue(options.hasLabel))),
    invalid: computed(() => Boolean(toValue(options.invalid))),
    required: computed(() => Boolean(toValue(options.required))),
    disabled: computed(() => Boolean(toValue(options.disabled))),
    size: computed(() => toValue(options.size) ?? "md"),
    setControlId: (owner, value) => {
      const others = controls.value.filter(
        (control) => control.owner !== owner,
      );

      controls.value = value ? [...others, { owner, id: value }] : others;
    },
  };
}

export function provideFieldContext(context: MtFieldContext | null) {
  provide(MATCHA_FIELD_KEY, context);
}

export function useFieldContext(): MtFieldContext | null {
  return inject(MATCHA_FIELD_KEY, null);
}

export function useFormField(
  options: UseFormFieldOptions = {},
): UseFormFieldReturn {
  const field = useFieldContext();
  const ownId = useId();

  const explicitId = computed(() => toValue(options.id) || undefined);

  if (field) {
    watch(explicitId, (value) => field.setControlId(ownId, value), {
      immediate: true,
    });
    onScopeDispose(() => field.setControlId(ownId, undefined));
  }

  const id = computed(() => explicitId.value ?? field?.id.value ?? ownId);

  const labelId = computed(() =>
    field?.hasLabel.value ? field.labelId.value : undefined,
  );

  const describedBy = computed(() =>
    joinIds(toValue(options.describedBy), field?.describedBy.value),
  );

  const invalid = computed(
    () => Boolean(toValue(options.invalid)) || Boolean(field?.invalid.value),
  );

  const required = computed(
    () => Boolean(toValue(options.required)) || Boolean(field?.required.value),
  );

  const disabled = computed(
    () => Boolean(toValue(options.disabled)) || Boolean(field?.disabled.value),
  );

  const size = computed(() => field?.size.value);

  const ariaAttrs = computed(() => {
    const result: MtFieldAriaAttrs = { id: id.value };

    if (describedBy.value) result["aria-describedby"] = describedBy.value;
    if (invalid.value) result["aria-invalid"] = true;
    if (required.value) result["aria-required"] = true;
    if (options.labelledBy && labelId.value) {
      result["aria-labelledby"] = labelId.value;
    }

    return result;
  });

  return {
    field,
    id,
    labelId,
    describedBy,
    invalid,
    required,
    disabled,
    size,
    ariaAttrs,
  };
}
