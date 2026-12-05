<script setup lang="ts">
import AppIcon from "./AppIcon.vue";
import { formatTime } from "../utils/community";
import type { AuthMode, NotificationItem } from "../types/community";

defineProps<{
  isLoggedIn: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  loadingNotifications: boolean;
}>();

const emit = defineEmits<{
  (e: "open-auth", mode: AuthMode): void;
  (e: "refresh"): void;
  (e: "mark-all-read"): void;
  (e: "click-item", item: NotificationItem): void;
}>();

function getTypeMeta(
  type: string
): { label: string; icon: "heart" | "message-circle" | "reply" | "bell" | "megaphone"; isOfficial?: boolean } {
  if (type === "announcement") return { label: "官方播报", icon: "megaphone", isOfficial: true };
  if (type === "like_post" || type === "like_comment") return { label: "点赞提醒", icon: "heart" };
  if (type === "reply_comment") return { label: "回复提醒", icon: "reply" };
  if (type === "dm") return { label: "私聊消息", icon: "message-circle" };
  if (type === "comment_post") return { label: "评论提醒", icon: "message-circle" };
  return { label: "系统通知", icon: "bell" };
}
</script>

<template>
  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title icon-inline">
          <AppIcon name="bell" :size="19" />
          <span>消息通知</span>
        </h2>
        <p class="section-sub">汇总点赞、评论、回复与好友私聊提醒（未读 {{ unreadCount }} 条）</p>
      </div>
      <div v-if="isLoggedIn" class="row-gap">
        <button
          v-if="unreadCount > 0"
          type="button"
          class="btn-mini icon-inline"
          @click="emit('mark-all-read')"
        >
          <AppIcon name="check-circle" :size="13" />
          <span>全部标为已读</span>
        </button>
        <button type="button" class="btn-mini icon-inline" @click="emit('refresh')">
          <AppIcon name="refresh" :size="13" />
          <span>刷新</span>
        </button>
      </div>
    </div>

    <div v-if="!isLoggedIn" class="notice-bar">
      <span>登录后即可查看你的互动通知与私聊提醒</span>
      <button type="button" class="btn-primary" @click="emit('open-auth', 'login')">立即登录</button>
    </div>

    <div v-else-if="loadingNotifications" class="empty-state">加载通知中...</div>
    <div v-else-if="notifications.length === 0" class="empty-state">暂时还没有收到任何消息通知~</div>
    <div v-else class="feed-list">
      <button
        v-for="item in notifications"
        :key="item.id"
        type="button"
        class="notif-card"
        :class="{ unread: !item.is_read }"
        @click="emit('click-item', item)"
      >
        <span
          class="notif-icon"
          :class="{ unread: !item.is_read, official: getTypeMeta(item.type).isOfficial }"
        >
          <AppIcon :name="getTypeMeta(item.type).icon" :size="16" />
        </span>
        <div class="notif-body">
          <div class="card-meta">
            <span class="row-gap" style="gap: 6px">
              <span
                v-if="getTypeMeta(item.type).isOfficial"
                class="vis-badge public"
                style="padding: 1px 8px; font-size: 11px"
              >
                官方播报
              </span>
              <strong v-else style="color: var(--text-main)">{{ getTypeMeta(item.type).label }}</strong>
              <span v-if="!item.is_read" class="unread-dot" />
            </span>
            <span>{{ formatTime(item.created_at) }}</span>
          </div>
          <p class="notif-text">{{ item.preview }}</p>
        </div>
      </button>
    </div>
  </section>
</template>
