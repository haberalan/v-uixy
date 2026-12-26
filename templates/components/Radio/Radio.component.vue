<template>
  <label
    :class="radioStyles({ disabled }, rootClass)"
    :style="rootStyle"
    :data-state="state"
    :data-disabled="disabled || undefined"
  >
    <input
      ref="inputRef"
      v-bind="attrs"
      :id="props.id"
      type="radio"
      :name="group?.name.value"
      :value="String(props.value)"
      :checked="checked"
      :required="group?.required.value"
      :disabled="disabled"
      :data-state="state"
      :class="radioInputStyles({ invalid: group?.invalid.value })"
      @change="group?.select(props.value)"
    />
    <span v-if="hasLabel" :class="radioLabelStyles()">
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>

<script setup lang="ts">
  import { warn } from "vue";
  import { useForwardedAttrs } from "~/composables";
  import {
    MATCHA_RADIO_GROUP_KEY,
    type MtRadioProps,
    type MtRadioSlots,
  } from "./Radio.types";
  import {
    radioInputStyles,
    radioLabelStyles,
    radioStyles,
  } from "./Radio.styles";

  const props = defineProps<MtRadioProps>();

  const slots = defineSlots<MtRadioSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const group = inject(MATCHA_RADIO_GROUP_KEY, null);

  if (!group) {
    warn("MtRadio must be placed inside a MtRadioGroup.");
  }

  const inputRef = ref<HTMLInputElement | null>(null);

  const checked = computed(() => group?.isChecked(props.value) ?? false);

  const disabled = computed(
    () => props.disabled || Boolean(group?.disabled.value),
  );

  const state = computed(() => (checked.value ? "checked" : "unchecked"));

  const hasLabel = computed(() => Boolean(props.label || slots.default));

  const focus = () => inputRef.value?.focus();

  defineExpose({ focus, el: inputRef });
</script>
