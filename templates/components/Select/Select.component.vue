<template>
  <div class="flex flex-col gap-1">
    <div class="relative flex flex-col-reverse gap-1" ref="refOptions">
      <div
        :class="selectStyles({ status, size }, $attrs.class as string)"
        :tabIndex="props.disabled ? -1 : 0"
        :auto-focus="props.autoFocus"
        ref="refTrigger"
        @click="handleOpen"
        @keydown="handleKeydownSelect"
        v-bind="filteredAttrs"
      >
        <div :class="valueWrapperStyles()">
          <p
            v-if="props.placeholder && (!model || model.length === 0)"
            class="pointer-events-none select-none truncate text-gray-500 dark:text-gray-700"
          >
            {{ props.placeholder }}
          </p>
          <div
            v-if="props.multiple"
            :class="badgesWrapperStyles({ disabled: props.disabled })"
          >
            <mt-badge
              v-for="(item, index) in model as string[]"
              data-badge
              variant="tertiary"
              size="xs"
              shape="pill"
              class="max-w-full"
              :key="`${item}--${index}`"
              @click.stop="handleClickSelectedOption(item)"
            >
              <span class="min-w-0 truncate">{{ getLabel(item) }}</span>
            </mt-badge>
          </div>
          <p v-else class="truncate">{{ getLabel(model as string) }}</p>
        </div>

        <div :class="trailingStyles()">
          <span
            v-if="hasMax"
            :class="counterStyles({ full: isAtMax, size })"
            aria-live="polite"
          >
            {{ selectedValues.length }}/{{ props.max }}
          </span>
          <mt-icon
            v-if="!props.multiple && model && minSelected === 0"
            name="close"
            :class="deselectIconStyles({ size })"
            @click.stop="handleDeselect"
          />
          <mt-icon name="chevron-down" :class="iconStyles({ open, size })" />
        </div>
      </div>

      <teleport to="body">
        <animate-presence>
          <motion.div
            v-if="open && !props.disabled"
            data-matcha-overlay
            :class="dropdownPanelStyles({ size })"
            :style="[dropdownStyles, { zIndex: dropdownZIndex }]"
            :initial="{ opacity: 0, y: -4, scale: 0.98 }"
            :animate="{ opacity: 1, y: 0, scale: 1 }"
            :exit="{ opacity: 0, scale: 0.98 }"
            :transition="{ duration: 0.12, ease: 'easeInOut' }"
          >
            <div ref="refDropdownEl" select-dropdown>
              <div v-if="props.search" class="mb-2" @click.stop>
                <mt-input
                  ref="refSearchInput"
                  v-model="search"
                  status="default"
                  icon="search"
                  icon-position="right"
                  placeholder="Search..."
                  :size="size === 'xl' ? 'lg' : size"
                />
              </div>

              <ul v-if="props.tree" class="flex flex-col gap-1 py-1">
                <template
                  v-for="option in filteredOptions"
                  :key="option.value ?? option.label"
                >
                  <SelectTreeItem
                    :option="option"
                    :depth="0"
                    :is-selected="isSelected"
                    :is-partially-selected="isPartiallySelected"
                    :is-blocked="isBlocked"
                    :expanded-items="effectiveExpandedItems"
                    :leaf-only="props.leafOnly"
                    :multiple="props.multiple"
                    :search-term="search"
                    :original-options="props.options"
                    :size="size"
                    @toggle-expand="toggleExpand"
                    @select="handleClick"
                  />
                </template>

                <li
                  v-if="filteredOptions.length === 0"
                  :class="
                    listItemPaddingStyles(
                      { size },
                      'text-center dark:text-gray-600',
                    )
                  "
                >
                  No results found
                </li>
              </ul>

              <ul v-else class="flex flex-col gap-1 py-1">
                <li
                  v-for="option in filteredOptions"
                  :tabIndex="option.disabled || isBlocked(option) ? -1 : 0"
                  :aria-disabled="isBlocked(option) || undefined"
                  :key="option.value ?? option.label"
                  :class="
                    itemStyles({
                      selected: isSelected(option),
                      disabled: !!option.disabled,
                      blocked: isBlocked(option),
                      size,
                    })
                  "
                  @keydown="handleKeydownOption($event, option)"
                  @click="handleClick(option.value ?? option.label)"
                >
                  {{ option.label }}
                  <mt-icon
                    v-if="isSelected(option)"
                    name="check"
                    :class="checkIconStyles({ size })"
                  />
                </li>

                <li
                  v-if="customAddVisible"
                  :class="
                    listItemPaddingStyles(
                      { size },
                      'relative rounded-1 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-900 text-gray-500 dark:text-gray-600',
                    )
                  "
                  @click="handleCustomAdd"
                >
                  Add: "{{ search }}"
                </li>

                <li
                  v-if="filteredOptions.length === 0 && !customAddVisible"
                  :class="
                    listItemPaddingStyles(
                      { size },
                      'text-center dark:text-gray-600',
                    )
                  "
                >
                  No results found
                </li>
              </ul>
            </div>
          </motion.div>
        </animate-presence>
      </teleport>
      <div v-if="props.label" :class="labelStyles({ status })">
        {{ props.label }}
      </div>
    </div>
    <animate-presence mode="wait" :initial="false">
      <motion.div
        v-if="!!text"
        class="overflow-hidden"
        :initial="{ height: 0 }"
        :animate="{ height: 'auto' }"
        :exit="{ height: 0 }"
        :transition="{ duration: 0.1, ease: 'easeInOut' }"
      >
        <animate-presence mode="wait" :initial="false">
          <motion.p
            :key="status + text"
            :class="helperStyles({ status })"
            :initial="{ opacity: 0, y: -4 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, y: 4 }"
            :transition="{ duration: 0.12, ease: 'easeInOut', delay: 0.1 }"
          >
            {{ text }}
          </motion.p>
        </animate-presence>
      </motion.div>
    </animate-presence>
  </div>
</template>

<script setup lang="ts" generic="T extends string | string[]">
  import { nextTick, onWatcherCleanup, onMounted } from "vue";
  import {
    selectStyles,
    iconStyles,
    labelStyles,
    itemStyles,
    helperStyles,
    badgesWrapperStyles,
    deselectIconStyles,
    dropdownPanelStyles,
    listItemPaddingStyles,
    checkIconStyles,
    valueWrapperStyles,
    trailingStyles,
    counterStyles,
  } from "./Select.styles";
  import type { MtSelectEmits, MtSelectProps } from "./Select.types";
  import { MtBadge } from "../Badge";
  import { MtIcon } from "../Icon";
  import { MtInput } from "../Input";
  import { motion, AnimatePresence } from "motion-v";
  import { useSelect } from "./composables";
  import { useOverlayLayer } from "~/composables";
  import SelectTreeItem from "./SelectTreeItem.vue";

  const props = withDefaults(defineProps<MtSelectProps>(), {
    deselectable: true,
    maxBehavior: "block",
  });

  const emits = defineEmits<MtSelectEmits>();

  const model = defineModel<T>({ required: true });

  defineOptions({
    inheritAttrs: false,
  });

  const attrs = useAttrs();

  const filteredAttrs = computed(() => {
    const { class: _, ...rest } = attrs;

    return rest;
  });

  const refTrigger = ref<HTMLElement>();
  const refDropdownEl = ref<HTMLElement>();
  const refSearchInput = ref<{ focus: () => void } | null>(null);

  const dropdownStyles = ref<Record<string, string>>({
    position: "absolute",
    top: "0px",
    left: "0px",
    width: "0px",
  });

  const {
    zIndex: dropdownZIndex,
    acquire: acquireLayer,
    release: releaseLayer,
  } = useOverlayLayer();

  const {
    refOptions,
    open,
    search,
    filteredOptions,
    effectiveExpandedItems,
    customAddVisible,
    selectedValues,
    hasMax,
    isAtMax,
    minSelected,
    isSelected,
    isPartiallySelected,
    isBlocked,
    getLabel,
    toggleExpand,
    handleOpen,
    handleKeydownSelect,
    handleKeydownOption,
    handleClickSelectedOption,
    handleClick,
    handleDeselect,
    handleCustomAdd,
  } = useSelect<T>(props, model as Ref<T>, emits, refDropdownEl);

  let positionRequestId = 0;

  const updateDropdownPosition = async () => {
    if (!open.value || props.disabled) return;

    const requestId = ++positionRequestId;

    await nextTick();
    await new Promise<void>((r) => requestAnimationFrame(() => r()));

    const trigger = refTrigger.value;
    const dropdown = refDropdownEl.value;
    if (!trigger || !dropdown) return;

    const triggerRect = trigger.getBoundingClientRect();
    const gap = 4;
    const pad = 8;
    const width = Math.max(80, triggerRect.width);

    const scrollY = window.scrollY;
    const scrollX = window.scrollX;

    const cs = window.getComputedStyle(dropdown);
    const maxH = Number.parseFloat(cs.maxHeight || "") || 240;
    const desiredH = Math.min(dropdown.scrollHeight || 0, maxH);

    const availableBelow = window.innerHeight - triggerRect.bottom - gap - pad;
    const availableAbove = triggerRect.top - gap - pad;

    const placeBelow =
      desiredH <= availableBelow || availableBelow >= availableAbove;

    let top =
      (placeBelow
        ? triggerRect.bottom + gap
        : triggerRect.top - gap - desiredH) + scrollY;

    const minTop = scrollY + pad;
    const maxTop = scrollY + window.innerHeight - desiredH - pad;
    top = Math.min(Math.max(minTop, top), Math.max(minTop, maxTop));

    let left = triggerRect.left + scrollX;
    const minLeft = scrollX + pad;
    const maxLeft = scrollX + window.innerWidth - width - pad;
    left = Math.min(Math.max(minLeft, left), Math.max(minLeft, maxLeft));

    if (requestId !== positionRequestId) return;

    dropdownStyles.value = {
      position: "absolute",
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${Math.round(width)}px`,
    };
  };

  const onResize = () => {
    void updateDropdownPosition();
  };

  const onAnyScroll = () => {
    void updateDropdownPosition();
  };

  const dropdownResizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          void updateDropdownPosition();
        })
      : null;

  watch(
    () => open.value,
    (isOpen) => {
      emits("openChange", isOpen);

      if (!isOpen) return;

      acquireLayer(refTrigger.value);

      void updateDropdownPosition();

      if (props.search) {
        nextTick(() => refSearchInput.value?.focus());
      }

      window.addEventListener("resize", onResize);
      if (props.followOnScroll) {
        window.addEventListener("scroll", onAnyScroll, true);
      }

      if (dropdownResizeObserver) {
        nextTick(() => {
          if (refDropdownEl.value)
            dropdownResizeObserver.observe(refDropdownEl.value);
        });
      }

      onWatcherCleanup(() => {
        releaseLayer();
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", onAnyScroll, true);
        dropdownResizeObserver?.disconnect();
      });
    },
  );

  onUnmounted(() => {
    releaseLayer();
    dropdownResizeObserver?.disconnect();
  });

  onMounted(() => {
    if (props.autoOpen && !props.disabled) {
      const delayMs = (props.delay ?? 0) * 1000;
      setTimeout(() => {
        nextTick(() => {
          open.value = true;
        });
      }, delayMs);
    }
  });

  watch(search, () => {
    if (!open.value) return;
    void updateDropdownPosition();
  });

  watch(
    () => filteredOptions.value.length,
    () => {
      if (!open.value) return;
      void updateDropdownPosition();
    },
  );

  watch(
    () => model.value,
    () => {
      if (!open.value) return;
      void updateDropdownPosition();
    },
    { deep: true },
  );

  const status = computed(() =>
    props.disabled ? "disabled" : (props.status ?? "default"),
  );

  const size = computed(() => props.size ?? "md");

  const text = computed(
    () =>
      ({
        error: props.errorText,
        default: props.helperText,
        disabled: "",
        valid: "",
      })[props.status ?? "default"],
  );
</script>
