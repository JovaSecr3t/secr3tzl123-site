<script setup lang="ts">
import AppIcon from "./AppIcon.vue";
import { getInitials } from "../utils/community";
import type {
  AuthMode,
  FrontendTab,
  PaletteKey,
  PaletteOption,
  ThemeMode,
} from "../types/community";

defineProps<{
  activeTab: FrontendTab;
  isLoggedIn: boolean;
  isAdmin: boolean;
  displayCurrentUser: string;
  userUid: number | null;
  theme: ThemeMode;
  palette: PaletteKey;
  palettes: PaletteOption[];
  unreadDmCount: number;
  unreadNotifCount: number;
  incomingFriendCount: number;
}>();

const emit = defineEmits<{
  (e: "update:activeTab", tab: FrontendTab): void;
  (e: "open-post", isPublic: boolean): void;
  (e: "open-profile"): void;
  (e: "go-admin"): void;
  (e: "set-palette", key: PaletteKey): void;
  (e: "toggle-theme"): void;
  (e: "open-auth", mode: AuthMode): void;
  (e: "logout"): void;
}>();
</script>

<template>
  <div class="nav-wrap">
    <header class="glass-nav">
      <button
        type="button"
        class="brand-btn"
        @click="emit('update:activeTab', 'home')"
      >
        <span class="brand-avatar">{{ getInitials(displayCurrentUser) }}</span>
        <span>欢迎您，{{ displayCurrentUser }}</span>
        <span v-if="isLoggedIn && userUid" class="uid-tag">#{{ userUid }}</span>
      </button>

      <nav class="nav-links" aria-label="主导航">
        <button
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'home' }"
          @click="emit('update:activeTab', 'home')"
        >
          <AppIcon name="home" :size="15" />
          <span>首页</span>
        </button>
        <button
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'community' }"
          @click="emit('update:activeTab', 'community')"
        >
          <AppIcon name="compass" :size="15" />
          <span>社区</span>
        </button>
        <button
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'moments' }"
          @click="emit('update:activeTab', 'moments')"
        >
          <AppIcon name="sparkles" :size="15" />
          <span>日常动态</span>
        </button>
        <button
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'friends' }"
          @click="emit('update:activeTab', 'friends')"
        >
          <AppIcon name="users" :size="15" />
          <span>好友</span>
          <span v-if="isLoggedIn && incomingFriendCount > 0" class="nav-badge">
            {{ incomingFriendCount > 99 ? "99+" : incomingFriendCount }}
          </span>
        </button>
        <button
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'chat' }"
          @click="emit('update:activeTab', 'chat')"
        >
          <AppIcon name="message-circle" :size="15" />
          <span>私聊</span>
          <span v-if="isLoggedIn && unreadDmCount > 0" class="nav-badge">
            {{ unreadDmCount > 99 ? "99+" : unreadDmCount }}
          </span>
        </button>
        <button
          v-if="isLoggedIn"
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'notifications' }"
          @click="emit('update:activeTab', 'notifications')"
        >
          <AppIcon name="bell" :size="15" />
          <span>通知</span>
          <span v-if="unreadNotifCount > 0" class="nav-badge">
            {{ unreadNotifCount > 99 ? "99+" : unreadNotifCount }}
          </span>
        </button>
        <button
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'private_space' }"
          @click="emit('update:activeTab', 'private_space')"
        >
          <AppIcon name="lock" :size="15" />
          <span>私密空间</span>
        </button>
        <button
          v-if="isLoggedIn"
          type="button"
          class="nav-pill"
          :class="{ active: activeTab === 'profile' }"
          @click="emit('open-profile')"
        >
          <AppIcon name="user" :size="15" />
          <span>用户中心</span>
        </button>
        <button
          v-if="isAdmin"
          type="button"
          class="nav-pill admin-entry"
          @click="emit('go-admin')"
        >
          <AppIcon name="shield" :size="15" />
          <span>管理后台</span>
        </button>
      </nav>

      <div class="nav-actions">
        <button
          type="button"
          class="upload-blog-btn"
          @click="emit('open-post', true)"
        >
          <AppIcon name="plus" :size="15" />
          <span>发布帖子</span>
        </button>

        <div class="palette-picker" title="切换整页背景色系">
          <button
            v-for="p in palettes"
            :key="p.key"
            type="button"
            class="palette-dot"
            :class="{ active: palette === p.key }"
            :style="{ background: p.color }"
            :title="p.label"
            :aria-label="`切换色系：${p.label}`"
            @click="emit('set-palette', p.key)"
          />
        </div>

        <button
          type="button"
          class="icon-btn icon-only"
          :title="theme === 'dark' ? '切换浅色外观' : '切换深色外观'"
          :aria-label="theme === 'dark' ? '切换浅色外观' : '切换深色外观'"
          @click="emit('toggle-theme')"
        >
          <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="16" />
        </button>

        <button
          v-if="isLoggedIn"
          type="button"
          class="icon-btn"
          @click="emit('logout')"
        >
          <AppIcon name="log-out" :size="15" />
          <span>退出</span>
        </button>
        <button
          v-else
          type="button"
          class="icon-btn primary-outline"
          @click="emit('open-auth', 'login')"
        >
          <AppIcon name="log-in" :size="15" />
          <span>登录 / 注册</span>
        </button>
      </div>
    </header>
  </div>
</template>
