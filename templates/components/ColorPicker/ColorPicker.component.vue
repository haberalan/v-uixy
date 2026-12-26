<template>
  <div
    ref="root"
    v-bind="attrs"
    :id="id"
    role="group"
    :aria-labelledby="labelledBy"
    :aria-describedby="describedBy"
    :aria-disabled="disabled || undefined"
    :class="colorPickerStyles(rootClass)"
    :style="rootStyle"
    :data-disabled="disabled || undefined"
  >
    <mt-label v-if="props.label" :id="labelId" :disabled="disabled">
      {{ props.label }}
    </mt-label>

    <div
      ref="area"
      role="slider"
      :tabindex="disabled ? -1 : 0"
      :aria-label="t.area"
      :aria-roledescription="t.areaRoleDescription"
      :aria-valuenow="Math.round(saturation)"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuetext="areaValueText"
      :aria-disabled="disabled || undefined"
      :class="colorPickerAreaStyles({ disabled })"
      :style="areaStyle"
      @pointerdown="onAreaPointerDown"
      @pointermove="onAreaPointerMove"
      @lostpointercapture="stopDragging"
      @keydown="onAreaKeydown"
    >
      <div :class="colorPickerThumbStyles()" :style="thumbStyle" />
    </div>

    <div dir="ltr" :class="colorPickerSlidersStyles()">
      <input
        type="range"
        min="0"
        max="360"
        step="1"
        :value="Math.round(hue)"
        :disabled="disabled"
        :aria-label="t.hue"
        :aria-valuetext="hueValueText"
        :class="colorPickerSliderStyles()"
        :style="{ background: HUE_GRADIENT }"
        @input="onHueInput"
      />
      <input
        v-if="props.withAlpha"
        type="range"
        min="0"
        max="100"
        step="1"
        :value="Math.round(alpha * 100)"
        :disabled="disabled"
        :aria-label="t.alpha"
        :aria-valuetext="`${Math.round(alpha * 100)}%`"
        :class="colorPickerSliderStyles()"
        :style="alphaTrackStyle"
        @input="onAlphaInput"
      />
    </div>

    <div :class="colorPickerFooterStyles()">
      <div
        aria-hidden="true"
        :class="colorPickerSwatchPreviewStyles({ disabled })"
        :style="{ background: layeredBackground(cssColor) }"
      />
      <input
        type="text"
        :value="formattedValue"
        :aria-label="t.value"
        :disabled="disabled"
        spellcheck="false"
        autocomplete="off"
        :class="colorPickerInputStyles({ format: props.format })"
        @change="onValueChange"
        @keydown.enter="onValueChange"
      />
      <mt-icon-button
        v-if="showEyeDropper"
        icon="drop"
        size="md"
        variant="ghost"
        :label="t.eyeDropper"
        :disabled="disabled"
        @click="pickFromScreen"
      />
    </div>

    <div
      v-if="props.swatches?.length"
      role="group"
      :aria-label="t.swatches"
      :class="colorPickerSwatchesStyles()"
    >
      <button
        v-for="(swatch, index) in props.swatches"
        :key="`${index}-${swatch}`"
        type="button"
        :aria-label="swatch"
        :aria-pressed="isCurrentSwatch(swatch)"
        :disabled="disabled"
        :class="colorPickerSwatchStyles({ selected: isCurrentSwatch(swatch) })"
        :style="{ background: layeredBackground(swatch) }"
        @click="applySwatch(swatch)"
      />
    </div>

    <input
      v-if="props.name"
      type="hidden"
      :name="props.name"
      :value="formattedValue"
      :disabled="disabled"
    />
  </div>
</template>

<script setup lang="ts">
  import {
    formatMessage,
    provideFieldContext,
    useFormField,
    useForwardedAttrs,
    useMessages,
  } from "~/composables";
  import { MtIconButton } from "../IconButton";
  import { MtLabel } from "../Label";
  import type { MtColorPickerProps } from "./ColorPicker.types";
  import { COLOR_PICKER_MESSAGES } from "./ColorPicker.messages";
  import {
    CHECKERBOARD_BACKGROUND,
    colorPickerAreaStyles,
    colorPickerFooterStyles,
    colorPickerInputStyles,
    colorPickerSliderStyles,
    colorPickerSlidersStyles,
    colorPickerStyles,
    colorPickerSwatchPreviewStyles,
    colorPickerSwatchStyles,
    colorPickerSwatchesStyles,
    colorPickerThumbStyles,
  } from "./ColorPicker.styles";
  import {
    formatColor,
    hsvToRgb,
    isSameColor,
    parseColor,
    rgbToHsv,
    type MtRgba,
  } from "./ColorPicker.utils";

  interface EyeDropperInstance {
    open: () => Promise<{ sRGBHex: string }>;
  }

  type EyeDropperConstructor = new () => EyeDropperInstance;

  const props = withDefaults(defineProps<MtColorPickerProps>(), {
    defaultValue: "#ff0000",
    format: "hex",
  });

  const model = defineModel<string>();

  defineOptions({
    inheritAttrs: false,
  });

  const HUE_GRADIENT =
    "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)";

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const rootRef = useTemplateRef<HTMLElement>("root");
  const areaRef = useTemplateRef<HTMLElement>("area");

  const labelId = useId();

  const {
    id,
    describedBy,
    disabled,
    labelId: fieldLabelId,
  } = useFormField({
    id: () => attrs.value.id as string | undefined,
    disabled: () => props.disabled,
    describedBy: () => attrs.value["aria-describedby"] as string | undefined,
  });

  provideFieldContext(null);

  const labelledBy = computed(
    () =>
      (props.label ? labelId : fieldLabelId.value) ??
      (attrs.value["aria-labelledby"] as string | undefined),
  );

  const t = useMessages("colorPicker", COLOR_PICKER_MESSAGES);

  const hue = ref(0);
  const saturation = ref(100);
  const brightness = ref(100);
  const alpha = ref(1);

  let lastEmitted: string | undefined;

  const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

  const color = computed<MtRgba>(() => ({
    ...hsvToRgb({ h: hue.value, s: saturation.value, v: brightness.value }),
    a: props.withAlpha ? alpha.value : 1,
  }));

  const formattedValue = computed(() =>
    formatColor(color.value, props.format, props.withAlpha),
  );

  const cssColor = computed(() => formatColor(color.value, "rgb", true));

  const applyColor = (next: MtRgba) => {
    const hsv = rgbToHsv(next);

    if (hsv.v > 0 && hsv.s > 0) hue.value = hsv.h;
    if (hsv.v > 0) saturation.value = hsv.s;

    brightness.value = hsv.v;
    alpha.value = next.a;
  };

  watch(
    model,
    (value) => {
      if (value !== undefined && value === lastEmitted) return;

      lastEmitted = undefined;

      const parsed = parseColor(value ?? props.defaultValue);

      if (parsed) applyColor(parsed);
    },
    { immediate: true },
  );

  const emitValue = () => {
    const value = formattedValue.value;

    if (value === model.value) return;

    lastEmitted = value;
    model.value = value;
  };

  const layeredBackground = (value: string) =>
    `linear-gradient(${value}, ${value}), ${CHECKERBOARD_BACKGROUND}`;

  const areaStyle = computed(() => ({
    background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hue.value} 100% 50%))`,
  }));

  const thumbStyle = computed(() => ({
    left: `${saturation.value}%`,
    top: `${100 - brightness.value}%`,
    backgroundColor: formatColor(color.value, "rgb", false),
  }));

  const alphaTrackStyle = computed(() => {
    const opaque = formatColor(color.value, "rgb", false);
    const transparent = formatColor({ ...color.value, a: 0 }, "rgb", true);

    return {
      background: `linear-gradient(to right, ${transparent}, ${opaque}), ${CHECKERBOARD_BACKGROUND}`,
    };
  });

  const areaValueText = computed(() =>
    formatMessage(t.value.areaValue, {
      saturation: Math.round(saturation.value),
      brightness: Math.round(brightness.value),
    }),
  );

  const hueValueText = computed(() =>
    formatMessage(t.value.hueValue, { hue: Math.round(hue.value) }),
  );

  let isDragging = false;

  const updateFromPointer = (event: PointerEvent) => {
    const rect = areaRef.value?.getBoundingClientRect();

    if (!rect) return;

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    saturation.value = clamp(x * 100, 0, 100);
    brightness.value = clamp(100 - y * 100, 0, 100);
    emitValue();
  };

  const onAreaPointerDown = (event: PointerEvent) => {
    if (disabled.value || event.button !== 0) return;

    event.preventDefault();
    areaRef.value?.focus();
    areaRef.value?.setPointerCapture(event.pointerId);
    isDragging = true;
    updateFromPointer(event);
  };

  const onAreaPointerMove = (event: PointerEvent) => {
    if (isDragging) updateFromPointer(event);
  };

  const stopDragging = () => {
    isDragging = false;
  };

  const onAreaKeydown = (event: KeyboardEvent) => {
    if (disabled.value) return;

    const step = event.shiftKey ? 10 : 1;
    let nextSaturation = Math.round(saturation.value);
    let nextBrightness = Math.round(brightness.value);

    switch (event.key) {
      case "ArrowLeft":
        nextSaturation -= step;
        break;
      case "ArrowRight":
        nextSaturation += step;
        break;
      case "ArrowUp":
        nextBrightness += step;
        break;
      case "ArrowDown":
        nextBrightness -= step;
        break;
      case "PageUp":
        nextBrightness += 10;
        break;
      case "PageDown":
        nextBrightness -= 10;
        break;
      case "Home":
        nextSaturation = 0;
        break;
      case "End":
        nextSaturation = 100;
        break;
      default:
        return;
    }

    event.preventDefault();
    saturation.value = clamp(nextSaturation, 0, 100);
    brightness.value = clamp(nextBrightness, 0, 100);
    emitValue();
  };

  const onHueInput = (event: Event) => {
    hue.value = Number((event.target as HTMLInputElement).value);
    emitValue();
  };

  const onAlphaInput = (event: Event) => {
    alpha.value = Number((event.target as HTMLInputElement).value) / 100;
    emitValue();
  };

  const onValueChange = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const parsed = parseColor(input.value);

    if (parsed) {
      applyColor(parsed);
      emitValue();
    }

    input.value = formattedValue.value;
  };

  const isCurrentSwatch = (swatch: string) => {
    const parsed = parseColor(swatch);

    return !!parsed && isSameColor(parsed, color.value);
  };

  const applySwatch = (swatch: string) => {
    const parsed = parseColor(swatch);

    if (!parsed) return;

    applyColor(parsed);
    emitValue();
  };

  const supportsEyeDropper = ref(false);

  const showEyeDropper = computed(
    () => props.withEyeDropper && supportsEyeDropper.value,
  );

  onMounted(() => {
    supportsEyeDropper.value = "EyeDropper" in window;
  });

  const pickFromScreen = async () => {
    const EyeDropper = (window as { EyeDropper?: EyeDropperConstructor })
      .EyeDropper;

    if (!EyeDropper) return;

    try {
      const result = await new EyeDropper().open();
      const parsed = parseColor(result.sRGBHex);

      if (!parsed || disabled.value) return;

      applyColor({ ...parsed, a: alpha.value });
      emitValue();
    } catch {
      return;
    }
  };

  const focus = () => areaRef.value?.focus();

  defineExpose({ focus, el: rootRef });
</script>
