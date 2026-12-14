<script setup lang="ts">
import type { LeaderboardColumn, LeaderboardRow } from "~/types/game";

const DEFAULT_LABELS: Record<LeaderboardColumn | "place" | "player", string> = {
  place: "Місце",
  player: "Учень",
  round: "За раунд",
  total: "Всього",
  delta: "Зміна",
  correct: "Правильних",
};

const props = withDefaults(
  defineProps<{
    rows: LeaderboardRow[];
    /** Columns after place and player, in display order. */
    columns?: LeaderboardColumn[];
    /** Overrides for column headers, e.g. `{ total: "Бали" }`. */
    labels?: Partial<Record<LeaderboardColumn | "place" | "player", string>>;
    size?: "md" | "lg";
    loading?: boolean;
    caption?: string;
    meLabel?: string;
  }>(),
  {
    columns: () => ["round", "total", "delta"],
    labels: () => ({}),
    size: "md",
    caption: "Таблиця результатів",
    meLabel: "Ти",
  },
);

const SKELETON_ROWS = 3;

const headers = computed(() => ({ ...DEFAULT_LABELS, ...props.labels }));
</script>

<template>
  <div v-if="loading" class="leaderboard-state leaderboard-state--loading" aria-busy="true">
    <span class="sr-only">Завантаження результатів</span>
    <div v-for="index in SKELETON_ROWS" :key="index" class="leaderboard-state__skeleton">
      <i class="leaderboard-state__skeleton-avatar" />
      <i class="leaderboard-state__skeleton-name" />
      <i class="leaderboard-state__skeleton-score" />
    </div>
  </div>

  <div v-else-if="rows.length === 0" class="leaderboard-state leaderboard-state--empty">
    <UiIcon name="trophy" :size="40" :stroke-width="2" class="leaderboard-state__icon" />
    <slot name="empty">
      <b class="leaderboard-state__title">Поки що порожньо</b>
      <span class="leaderboard-state__text">Таблиця з'явиться після першого питання.</span>
    </slot>
  </div>

  <div v-else class="leaderboard">
    <table :class="['leaderboard__table', `leaderboard__table--${size}`]">
      <caption class="sr-only">
        {{
          caption
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col" class="leaderboard__col-place">{{ headers.place }}</th>
          <th scope="col">{{ headers.player }}</th>
          <th
            v-for="column in columns"
            :key="column"
            scope="col"
            :class="column === 'delta' ? 'leaderboard__center' : 'leaderboard__num'"
          >
            {{ headers[column] }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.id"
          :class="{
            'leaderboard__row--top': row.place <= 3,
            'leaderboard__row--me': row.isMe,
          }"
        >
          <td><GamePlaceBadge :place="row.place" /></td>
          <td>
            <GamePlayerIdentity :name="row.name" :color="row.color">
              <UiBadge v-if="row.isMe" variant="brand">{{ meLabel }}</UiBadge>
            </GamePlayerIdentity>
          </td>
          <td
            v-for="column in columns"
            :key="column"
            :class="column === 'delta' ? 'leaderboard__center' : 'leaderboard__num'"
          >
            <template v-if="column === 'round'">
              <span v-if="row.roundScore" class="leaderboard__plus">
                +{{ formatScore(row.roundScore) }}
              </span>
              <span v-else class="leaderboard__zero">0</span>
            </template>
            <template v-else-if="column === 'total'">{{ formatScore(row.totalScore) }}</template>
            <GameRankDelta v-else-if="column === 'delta'" :delta="row.delta ?? 0" />
            <template v-else>{{ row.correctCount ?? 0 }} / {{ row.questionCount ?? 0 }}</template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style lang="scss" scoped>
.leaderboard {
  width: 100%;
  overflow-x: auto;
  border-radius: var(--r-lg);
  background: #fff;
  box-shadow: var(--sh-2);

  &__table {
    width: 100%;
    overflow: clip;
    border-spacing: 0;
    border-collapse: separate;
    border-radius: var(--r-lg);
    background: #fff;
    color: var(--c-text);
    font-family: var(--font);

    th {
      padding: 14px var(--s-4);
      border-bottom: 1px solid var(--c-n-200);
      background: var(--c-n-50);
      color: var(--c-n-600);
      font: var(--fw-bold) 12px / 1.2 var(--font);
      text-align: left;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }

    td {
      padding: 12px var(--s-4);
      border-bottom: 1px solid var(--c-n-100);
      font: var(--fw-semi) var(--fs-md) / 1.3 var(--font);
      vertical-align: middle;
    }

    tbody tr:last-child td {
      border-bottom: 0;
    }

    tbody tr:hover td {
      background: var(--c-n-50);
    }

    &--lg {
      th,
      td {
        padding: 16px var(--s-5);
      }

      td {
        font-size: var(--fs-lg);
      }
    }

    @include media-down($md) {
      th {
        padding: 12px 10px;
        font-size: 11px;
      }

      td,
      &--lg td {
        padding: 10px;
        font-size: var(--fs-sm);
      }
    }
  }

  &__col-place {
    width: 12%;
  }

  &__num,
  &__table th.leaderboard__num {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  &__table th.leaderboard__center,
  &__center {
    text-align: center;
  }

  &__row--top td {
    font-weight: var(--fw-xbold);
  }

  &__table tbody tr.leaderboard__row--me td {
    background: var(--c-brand-50);
    font-weight: var(--fw-xbold);
  }

  &__plus {
    color: var(--c-success-text);
    font-weight: var(--fw-xbold);
  }

  &__zero {
    color: var(--c-n-500);
  }
}

.leaderboard-state {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: var(--s-6);
  border-radius: var(--r-lg);
  background: #fff;
  color: var(--c-text);
  box-shadow: var(--sh-1);

  &--empty {
    align-items: center;
    gap: 10px;
    text-align: center;
  }

  &__icon {
    color: var(--c-brand-300);
  }

  &__title {
    font: var(--fw-xbold) 18px / 1.3 var(--font);
  }

  &__text {
    color: var(--c-text-muted);
    font-size: 14px;
  }

  &__skeleton {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__skeleton-avatar,
  &__skeleton-name,
  &__skeleton-score {
    height: 14px;
    border-radius: 7px;
    background: var(--c-n-100);
  }

  &__skeleton-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
  }

  &__skeleton-name {
    flex: 1;
  }

  &__skeleton-score {
    width: 60px;
  }
}
</style>
