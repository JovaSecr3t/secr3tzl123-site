<script setup lang="ts">
export type IconName =
  | "home"
  | "compass"
  | "sparkles"
  | "lock"
  | "user"
  | "users"
  | "shield"
  | "shield-check"
  | "file-text"
  | "plus"
  | "sun"
  | "moon"
  | "log-in"
  | "log-out"
  | "arrow-left"
  | "arrow-right"
  | "refresh"
  | "search"
  | "copy"
  | "x"
  | "eye"
  | "eye-off"
  | "trash"
  | "heart"
  | "message-circle"
  | "globe"
  | "check-circle"
  | "circle"
  | "alert-triangle"
  | "ban"
  | "user-check"
  | "user-x"
  | "clock"
  | "reply"
  | "maximize"
  | "send"
  | "award"
  | "key"
  | "filter"
  | "chevron-up"
  | "chevron-down"
  | "check"
  | "edit"
  | "hash"
  | "sliders"
  | "bell"
  | "megaphone"
  | "user-plus"
  | "pin";

withDefaults(
  defineProps<{
    name: IconName;
    size?: number;
    filled?: boolean;
    strokeWidth?: number;
  }>(),
  {
    size: 16,
    filled: false,
    strokeWidth: 1.85,
  }
);
</script>

<template>
  <svg
    class="app-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'home'">
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5.5 9.5V19a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V9.5" />
      <path d="M9.5 21v-6a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v6" />
    </template>

    <template v-else-if="name === 'compass'">
      <circle cx="12" cy="12" r="9.5" />
      <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2" />
    </template>

    <template v-else-if="name === 'sparkles'">
      <path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
      <path d="M5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6L5 16z" />
    </template>

    <template v-else-if="name === 'lock'">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1" fill="currentColor" stroke="none" />
    </template>

    <template v-else-if="name === 'user'">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </template>

    <template v-else-if="name === 'users'">
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3 19.5a6.5 6.5 0 0 1 13 0" />
      <path d="M16.5 5.2a3 3 0 0 1 0 5.6" />
      <path d="M18.5 14a5.5 5.5 0 0 1 3 5.5" />
    </template>

    <template v-else-if="name === 'shield'">
      <path d="M12 2.8l7.5 3.2v5.8c0 4.6-3.1 8.4-7.5 9.7-4.4-1.3-7.5-5.1-7.5-9.7V6L12 2.8z" />
    </template>

    <template v-else-if="name === 'shield-check'">
      <path d="M12 2.8l7.5 3.2v5.8c0 4.6-3.1 8.4-7.5 9.7-4.4-1.3-7.5-5.1-7.5-9.7V6L12 2.8z" />
      <path d="M8.8 12.2l2.2 2.2 4.4-4.4" />
    </template>

    <template v-else-if="name === 'file-text'">
      <path d="M14.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.5L14.5 3z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </template>

    <template v-else-if="name === 'plus'">
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </template>

    <template v-else-if="name === 'sun'">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2" />
      <path d="M12 19.3v2.2" />
      <path d="M4.9 4.9l1.6 1.6" />
      <path d="M17.5 17.5l1.6 1.6" />
      <path d="M2.5 12h2.2" />
      <path d="M19.3 12h2.2" />
      <path d="M4.9 19.1l1.6-1.6" />
      <path d="M17.5 6.5l1.6-1.6" />
    </template>

    <template v-else-if="name === 'moon'">
      <path d="M20.2 14.5A8.2 8.2 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7z" />
    </template>

    <template v-else-if="name === 'log-in'">
      <path d="M14.5 4h3.5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3.5" />
      <path d="M10 16l4-4-4-4" />
      <path d="M14 12H4" />
    </template>

    <template v-else-if="name === 'log-out'">
      <path d="M9.5 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3.5" />
      <path d="M15.5 16l4-4-4-4" />
      <path d="M19.5 12H9.5" />
    </template>

    <template v-else-if="name === 'arrow-left'">
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </template>

    <template v-else-if="name === 'arrow-right'">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </template>

    <template v-else-if="name === 'refresh'">
      <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
      <path d="M20 20v-4h-4" />
    </template>

    <template v-else-if="name === 'search'">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.8-3.8" />
    </template>

    <template v-else-if="name === 'copy'">
      <rect x="9" y="9" width="11" height="11" rx="2.2" />
      <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
    </template>

    <template v-else-if="name === 'x'">
      <path d="M18 6L6 18" />
      <path d="M6 6l12 12" />
    </template>

    <template v-else-if="name === 'eye'">
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </template>

    <template v-else-if="name === 'eye-off'">
      <path d="M3 3l18 18" />
      <path d="M10.6 6A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.3 4.2" />
      <path d="M14.2 14.2a3 3 0 0 1-4.4-4.4" />
      <path d="M6.2 6.8C3.9 8.5 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.5 0 2.9-.3 4.1-.9" />
    </template>

    <template v-else-if="name === 'trash'">
      <path d="M4 7h16" />
      <path d="M9.5 4h5a1 1 0 0 1 1 1v2h-7V5a1 1 0 0 1 1-1z" />
      <path d="M6.5 7l1 12.5a1.8 1.8 0 0 0 1.8 1.5h5.4a1.8 1.8 0 0 0 1.8-1.5L17.5 7" />
      <path d="M10 11.5v5.5" />
      <path d="M14 11.5v5.5" />
    </template>

    <template v-else-if="name === 'heart'">
      <path
        d="M12 20.4l-1.2-1.1C6 15 3 12.3 3 8.8A4.8 4.8 0 0 1 7.8 4c1.7 0 3.2.8 4.2 2.1A5.3 5.3 0 0 1 16.2 4 4.8 4.8 0 0 1 21 8.8c0 3.5-3 6.2-7.8 10.5L12 20.4z"
        :fill="filled ? 'currentColor' : 'none'"
      />
    </template>

    <template v-else-if="name === 'message-circle'">
      <path d="M20.5 11.5a8.3 8.3 0 0 1-8.5 8.2 8.7 8.7 0 0 1-3.8-.9L3.5 20l1.2-4.3a8.1 8.1 0 0 1-1.2-4.2A8.3 8.3 0 0 1 12 3.3a8.3 8.3 0 0 1 8.5 8.2z" />
    </template>

    <template v-else-if="name === 'globe'">
      <circle cx="12" cy="12" r="9.2" />
      <path d="M2.8 12h18.4" />
      <path d="M12 2.8a14 14 0 0 1 3.6 9.2A14 14 0 0 1 12 21.2 14 14 0 0 1 8.4 12 14 14 0 0 1 12 2.8z" />
    </template>

    <template v-else-if="name === 'check-circle'">
      <circle cx="12" cy="12" r="9.2" />
      <path d="M8.5 12.3l2.3 2.3 4.8-4.8" />
    </template>

    <template v-else-if="name === 'circle'">
      <circle cx="12" cy="12" r="8.5" />
    </template>

    <template v-else-if="name === 'alert-triangle'">
      <path d="M10.4 4.2L2.8 17.5a1.8 1.8 0 0 0 1.6 2.7h15.2a1.8 1.8 0 0 0 1.6-2.7L13.6 4.2a1.8 1.8 0 0 0-3.2 0z" />
      <path d="M12 9.5v4.2" />
      <circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none" />
    </template>

    <template v-else-if="name === 'ban'">
      <circle cx="12" cy="12" r="9" />
      <path d="M5.7 5.7l12.6 12.6" />
    </template>

    <template v-else-if="name === 'user-check'">
      <circle cx="9.5" cy="8" r="3.8" />
      <path d="M3 19.5a6.5 6.5 0 0 1 13 0" />
      <path d="M16 12l2 2 4-4" />
    </template>

    <template v-else-if="name === 'user-x'">
      <circle cx="9.5" cy="8" r="3.8" />
      <path d="M3 19.5a6.5 6.5 0 0 1 13 0" />
      <path d="M17 10l4 4" />
      <path d="M21 10l-4 4" />
    </template>

    <template v-else-if="name === 'clock'">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </template>

    <template v-else-if="name === 'reply'">
      <path d="M9 14L4 9l5-5" />
      <path d="M20 20v-6a5 5 0 0 0-5-5H4" />
    </template>

    <template v-else-if="name === 'maximize'">
      <path d="M15 3h6v6" />
      <path d="M9 21H3v-6" />
      <path d="M21 3l-7 7" />
      <path d="M3 21l7-7" />
    </template>

    <template v-else-if="name === 'send'">
      <path d="M21 3L10 14" />
      <path d="M21 3l-6.8 18-3.7-7.5L3 9.8 21 3z" />
    </template>

    <template v-else-if="name === 'award'">
      <circle cx="12" cy="8.5" r="5.5" />
      <path d="M8.5 13.5L7 21l5-2.8L17 21l-1.5-7.5" />
    </template>

    <template v-else-if="name === 'key'">
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9" />
      <path d="M16.5 6.5l2.5 2.5" />
      <path d="M14 9l2 2" />
    </template>

    <template v-else-if="name === 'filter'">
      <path d="M3.5 5h17l-6.5 7.6v5.2l-4 2v-7.2L3.5 5z" />
    </template>

    <template v-else-if="name === 'chevron-up'">
      <path d="M6 15l6-6 6 6" />
    </template>

    <template v-else-if="name === 'chevron-down'">
      <path d="M6 9l6 6 6-6" />
    </template>

    <template v-else-if="name === 'check'">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </template>

    <template v-else-if="name === 'edit'">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </template>

    <template v-else-if="name === 'hash'">
      <path d="M5 9h14" />
      <path d="M5 15h14" />
      <path d="M10 4L8 20" />
      <path d="M16 4l-2 16" />
    </template>

    <template v-else-if="name === 'sliders'">
      <path d="M4 21v-7" />
      <path d="M4 10V3" />
      <path d="M12 21v-9" />
      <path d="M12 8V3" />
      <path d="M20 21v-5" />
      <path d="M20 12V3" />
      <path d="M2 14h4" />
      <path d="M10 8h4" />
      <path d="M18 16h4" />
    </template>

    <template v-else-if="name === 'bell'">
      <path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 5 2 6.5 2 6.5H4.5s2-1.5 2-6.5z" />
      <path d="M10 19.5a2 2 0 0 0 4 0" />
    </template>

    <template v-else-if="name === 'megaphone'">
      <path d="M3 11v2a1 1 0 0 0 1 1h2.5l6.5 4V6L6.5 10H4a1 1 0 0 0-1 1z" />
      <path d="M16.5 9.5a4 4 0 0 1 0 5" />
      <path d="M19 7a7.5 7.5 0 0 1 0 10" />
    </template>

    <template v-else-if="name === 'user-plus'">
      <circle cx="9.5" cy="8" r="3.8" />
      <path d="M3 19.5a6.5 6.5 0 0 1 13 0" />
      <path d="M19 8v6" />
      <path d="M16 11h6" />
    </template>

    <template v-else-if="name === 'pin'">
      <path d="M12 17v5" />
      <path d="M9 4h6l1 5 2.5 2.5V14H5.5v-2.5L8 9l1-5z" />
    </template>
  </svg>
</template>
