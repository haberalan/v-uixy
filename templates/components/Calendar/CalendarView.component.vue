<template>
  <div :class="calendarMonthsStyles()">
    <div class="sr-only" aria-live="polite" aria-atomic="true">
      {{ liveHeading }}
    </div>

    <div
      v-for="(month, monthIndex) in months"
      :key="month.key"
      :class="calendarMonthStyles()"
    >
      <div :class="calendarHeaderStyles()">
        <mt-icon-button
          v-if="monthIndex === 0"
          icon="chevron-left"
          size="sm"
          variant="outline"
          class="rtl:rotate-180"
          :label="labels.previous"
          :disabled="!canGoPrevious"
          @click="goPrevious"
        />
        <span
          v-else
          aria-hidden="true"
          :class="calendarNavPlaceholderStyles()"
        />

        <div :id="headingId(monthIndex)" :class="calendarHeadingStyles()">
          {{ month.heading }}
        </div>

        <mt-icon-button
          v-if="monthIndex === months.length - 1"
          icon="chevron-right"
          size="sm"
          variant="outline"
          class="rtl:rotate-180"
          :label="labels.next"
          :disabled="!canGoNext"
          @click="goNext"
        />
        <span
          v-else
          aria-hidden="true"
          :class="calendarNavPlaceholderStyles()"
        />
      </div>

      <table
        role="grid"
        :aria-labelledby="headingId(monthIndex)"
        :aria-multiselectable="selection.multiple || undefined"
        :aria-disabled="disabled || undefined"
        :class="calendarGridStyles()"
        @keydown="onKeydown"
      >
        <thead>
          <tr>
            <th
              v-for="weekday in weekdays"
              :key="weekday.key"
              scope="col"
              :abbr="weekday.long"
              :class="calendarWeekdayStyles()"
            >
              <span aria-hidden="true">{{ weekday.short }}</span>
              <span class="sr-only">{{ weekday.long }}</span>
            </th>
          </tr>
        </thead>
        <tbody @mouseleave="clearHighlight">
          <tr v-for="week in month.weeks" :key="week[0]?.key">
            <td
              v-for="cell in week"
              :key="cell.key"
              role="gridcell"
              :aria-selected="cell.outside ? undefined : isSelected(cell)"
              :aria-disabled="cell.disabled || undefined"
              :class="calendarCellStyles(getRangeState(cell))"
            >
              <span
                v-if="cell.outside"
                aria-hidden="true"
                :class="calendarDayStyles({ outside: true })"
              >
                {{ cell.day }}
              </span>
              <button
                v-else
                type="button"
                data-calendar-cell
                :data-value="cell.key"
                :data-today="cell.today || undefined"
                :data-selected="isSelected(cell) || undefined"
                :data-disabled="cell.disabled || undefined"
                :tabindex="cell.tabbable ? 0 : -1"
                :aria-label="cell.label"
                :aria-current="cell.today ? 'date' : undefined"
                :disabled="cell.disabled"
                :class="calendarDayStyles(getDayState(cell))"
                @click="selection.select(cell.date)"
                @focus="onCellFocus(cell.date)"
                @mouseenter="selection.highlight?.(cell.date)"
              >
                {{ cell.day }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useCalendarContext, type MtCalendarCell } from "~/composables";
  import { MtIconButton } from "../IconButton";
  import {
    calendarCellStyles,
    calendarDayStyles,
    calendarGridStyles,
    calendarHeaderStyles,
    calendarHeadingStyles,
    calendarMonthStyles,
    calendarMonthsStyles,
    calendarNavPlaceholderStyles,
    calendarWeekdayStyles,
  } from "./Calendar.styles";

  const {
    months,
    weekdays,
    liveHeading,
    labels,
    disabled,
    canGoPrevious,
    canGoNext,
    selection,
    goPrevious,
    goNext,
    onKeydown,
    onCellFocus,
  } = useCalendarContext();

  const id = useId();

  const headingId = (monthIndex: number) => `${id}-heading-${monthIndex}`;

  const isSelected = (cell: MtCalendarCell) =>
    selection.isSelected(cell.date);

  const getRangeState = (cell: MtCalendarCell) => {
    if (cell.outside || !selection.isInRange) {
      return { inRange: false, rangeStart: false, rangeEnd: false };
    }

    return {
      inRange: selection.isInRange(cell.date),
      rangeStart: selection.isRangeStart?.(cell.date) ?? false,
      rangeEnd: selection.isRangeEnd?.(cell.date) ?? false,
    };
  };

  const getDayState = (cell: MtCalendarCell) => {
    const { inRange, rangeStart, rangeEnd } = getRangeState(cell);
    const isEndpoint = rangeStart || rangeEnd;
    const selected = selection.isInRange ? isEndpoint : isSelected(cell);

    return {
      selected,
      inRange: inRange && !isEndpoint,
      outside: false,
      today: cell.today,
    };
  };

  const clearHighlight = () => selection.highlight?.(null);
</script>
