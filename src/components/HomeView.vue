<script setup lang="ts">
import AppIcon from "./AppIcon.vue";
import { formatTime, getInitials } from "../utils/community";
import type {
  AnnouncementItem,
  AuthMode,
  FrontendTab,
  NoteItem,
  PostItem,
} from "../types/community";

defineProps<{
  isLoggedIn: boolean;
  displayCurrentUser: string;
  userUid: number | null;
  userPersonalId: string;
  clockText: string;
  loadingData: boolean;
  publicPosts: PostItem[];
  publicNotes: NoteItem[];
  announcements: AnnouncementItem[];
}>();

const emit = defineEmits<{
  (e: "navigate", tab: FrontendTab): void;
  (e: "read-post", post: PostItem): void;
  (e: "open-auth", mode: AuthMode): void;
  (e: "read-announcement", ann: AnnouncementItem): void;
  (e: "open-all-announcements"): void;
}>();
</script>

<template>
  <section class="hero-grid">
    <div class="glass-card hero-main">
      <div class="hero-profile">
        <div class="hero-avatar">{{ getInitials(displayCurrentUser) }}</div>
        <div>
          <h1 class="hero-title">欢迎您，{{ displayCurrentUser }}</h1>
          <p class="hero-subtitle">社区交流、日常动态与个人私密空间</p>
        </div>
      </div>

      <div class="tag-row">
        <span class="tag-chip"><span class="status-dot" />社区运行中</span>
        <span v-if="isLoggedIn && userUid" class="tag-chip">
          专属 UID：#{{ userUid }}
        </span>
        <span v-if="isLoggedIn && userPersonalId" class="tag-chip">
          个人 ID：{{ userPersonalId }}
        </span>
        <button
          v-else
          type="button"
          class="tag-chip"
          style="cursor: pointer"
          @click="emit('open-auth', 'login')"
        >
          点击右上角登录获取专属 UID
        </button>
      </div>

      <div class="hero-quick-actions">
        <button
          type="button"
          class="btn-primary icon-inline"
          @click="emit('navigate', 'community')"
        >
          <AppIcon name="compass" :size="15" />
          <span>逛社区广场</span>
        </button>
        <button
          type="button"
          class="btn-ghost icon-inline"
          @click="emit('navigate', 'moments')"
        >
          <AppIcon name="sparkles" :size="15" />
          <span>记一条日常</span>
        </button>
        <button
          type="button"
          class="btn-ghost icon-inline"
          @click="emit('navigate', 'chat')"
        >
          <AppIcon name="message-circle" :size="15" />
          <span>好友私聊</span>
        </button>
        <button
          type="button"
          class="btn-ghost icon-inline"
          @click="emit('navigate', 'friends')"
        >
          <AppIcon name="user-plus" :size="15" />
          <span>添加好友</span>
        </button>
        <button
          type="button"
          class="btn-ghost icon-inline"
          @click="emit('navigate', 'private_space')"
        >
          <AppIcon name="lock" :size="15" />
          <span>私密空间</span>
        </button>
      </div>
    </div>

    <div class="glass-card bento-side">
      <div class="clock-box">
        <div class="clock-label icon-inline">
          <AppIcon name="clock" :size="13" />
          <span>当前本地时间</span>
        </div>
        <div class="clock-time">{{ clockText }}</div>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-label icon-inline">
            <AppIcon name="file-text" :size="13" />
            <span>社区帖子</span>
          </div>
          <div class="stat-num">{{ publicPosts.length }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label icon-inline">
            <AppIcon name="sparkles" :size="13" />
            <span>公开日常</span>
          </div>
          <div class="stat-num">{{ publicNotes.length }}</div>
        </div>
      </div>
    </div>
  </section>

  <section v-if="announcements.length > 0" class="glass-card announcement-card">
    <div class="section-header" style="margin-bottom: 12px">
      <div class="icon-inline">
        <span class="metric-icon accent" style="width: 32px; height: 32px; border-radius: 10px">
          <AppIcon name="megaphone" :size="16" />
        </span>
        <div>
          <h2 class="section-title" style="font-size: 16.5px">站点公告与更新内容</h2>
          <p class="section-sub" style="margin-top: 0">管理员发布的最新播报、版本更新与社区动态</p>
        </div>
      </div>
      <button
        type="button"
        class="link-btn icon-inline"
        @click="emit('open-all-announcements')"
      >
        <span>查看全部 ({{ announcements.length }})</span>
        <AppIcon name="arrow-right" :size="14" />
      </button>
    </div>
    <div class="feed-list" style="gap: 10px">
      <button
        v-for="ann in announcements.slice(0, 3)"
        :key="ann.id"
        type="button"
        class="moment-card announcement-item-btn"
        @click="emit('read-announcement', ann)"
      >
        <div class="card-meta">
          <div class="row-gap" style="gap: 8px">
            <span v-if="ann.is_pinned" class="vis-badge public icon-inline">
              <AppIcon name="pin" :size="11" />
              <span>置顶</span>
            </span>
            <strong style="font-size: 14.5px; color: var(--text-main)">{{ ann.title }}</strong>
          </div>
          <span>{{ ann.author_name }} · {{ formatTime(ann.created_at) }}</span>
        </div>
        <p class="blog-excerpt" style="margin-top: 2px">{{ ann.content }}</p>
      </button>
    </div>
  </section>

  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title">社区 · 最新帖子</h2>
        <p class="section-sub">
          浏览大家公开分享的内容，支持点赞、楼中楼评论与公开/私密切换
        </p>
      </div>
      <button
        type="button"
        class="link-btn icon-inline"
        @click="emit('navigate', 'community')"
      >
        <span>进入社区</span>
        <AppIcon name="arrow-right" :size="14" />
      </button>
    </div>

    <div v-if="loadingData" class="skeleton-grid" aria-label="加载最新帖子中">
      <div v-for="i in 4" :key="i" class="skeleton-card">
        <div class="skeleton-line" style="width: 42%" />
        <div class="skeleton-line" style="width: 78%; height: 18px" />
        <div class="skeleton-line" style="width: 100%" />
        <div class="skeleton-line" style="width: 64%" />
      </div>
    </div>
    <div v-else-if="publicPosts.length === 0" class="empty-state">
      社区还没有帖子，点击右上角「发布帖子」发第一条吧~
    </div>
    <div v-else class="blog-grid">
      <article
        v-for="post in publicPosts.slice(0, 4)"
        :key="post.id"
        class="blog-card"
        @click="emit('read-post', post)"
      >
        <div>
          <div class="card-meta" style="margin-bottom: 10px">
            <span class="vis-badge public icon-inline">
              <AppIcon name="globe" :size="12" />
              <span>社区公开</span>
            </span>
            <span class="row-gap" style="gap: 6px">
              <span>{{ post.author_name }}</span>
              <span v-if="post.author_uid" class="uid-tag">#{{ post.author_uid }}</span>
            </span>
          </div>
          <h3 class="blog-title">{{ post.title }}</h3>
          <p class="blog-excerpt">{{ post.content }}</p>
        </div>

        <div class="card-meta">
          <span>{{ formatTime(post.created_at) }}</span>
          <span class="metric-inline">
            <span class="icon-inline">
              <AppIcon name="heart" :size="13" :filled="Boolean(post.liked_by_me)" />
              <span>{{ post.like_count || 0 }}</span>
            </span>
            <span class="icon-inline">
              <AppIcon name="message-circle" :size="13" />
              <span>{{ post.comment_count || 0 }}</span>
            </span>
          </span>
        </div>
      </article>
    </div>
  </section>

  <section class="glass-card">
    <div class="section-header">
      <h2 class="section-title">最新日常 · Moments</h2>
      <button
        type="button"
        class="link-btn icon-inline"
        @click="emit('navigate', 'moments')"
      >
        <span>查看全部 / 发布</span>
        <AppIcon name="arrow-right" :size="14" />
      </button>
    </div>

    <div v-if="loadingData" class="feed-list" aria-label="加载最新日常中">
      <div v-for="i in 3" :key="i" class="skeleton-card">
        <div class="skeleton-line" style="width: 34%" />
        <div class="skeleton-line" style="width: 92%" />
      </div>
    </div>
    <div v-else-if="publicNotes.length === 0" class="empty-state">
      还没有公开日常~
    </div>
    <div v-else class="feed-list">
      <div
        v-for="note in publicNotes.slice(0, 3)"
        :key="note.id"
        class="moment-card"
      >
        <div class="card-meta">
          <span class="mood-badge">{{ note.mood || "日常" }}</span>
          <span>{{ formatTime(note.created_at) }}</span>
        </div>
        <p class="card-text">{{ note.content }}</p>
      </div>
    </div>
  </section>
</template>
