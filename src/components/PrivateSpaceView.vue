<script setup lang="ts">
import { computed, ref } from "vue";
import type { AuthMode, NoteItem, PostItem } from "../types/community";
import { formatTime } from "../utils/community";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{
  isLoggedIn: boolean;
  privatePosts: PostItem[];
  privateNotes: NoteItem[];
}>();

defineEmits<{
  (e: "open-auth", mode: AuthMode): void;
  (e: "open-post", isPublic: boolean): void;
  (e: "read-post", post: PostItem): void;
  (e: "toggle-post-visibility", post: PostItem): void;
  (e: "delete-post", id: string): void;
  (e: "toggle-note-visibility", note: NoteItem): void;
  (e: "delete-note", id: string): void;
}>();

type SpaceFilter = "all" | "posts" | "notes";
const spaceFilter = ref<SpaceFilter>("all");

const showPostsSection = computed(
  () => spaceFilter.value === "all" || spaceFilter.value === "posts"
);
const showNotesSection = computed(
  () => spaceFilter.value === "all" || spaceFilter.value === "notes"
);
</script>

<template>
  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title icon-inline">
          <AppIcon name="lock" :size="19" />
          <span>我的私密空间</span>
        </h2>
        <p class="section-sub">
          仅你自己登录后可见（包括管理员在内的其他人都看不到），随时可删除或转为公开
        </p>
      </div>
      <button
        v-if="isLoggedIn"
        type="button"
        class="btn-primary icon-inline"
        @click="$emit('open-post', false)"
      >
        <AppIcon name="plus" :size="15" />
        <span>写一篇私密帖子</span>
      </button>
    </div>

    <div v-if="!isLoggedIn" class="notice-bar">
      <span class="icon-inline">
        <AppIcon name="shield-check" :size="16" />
        <span>请先登录以查看和管理你的私密内容</span>
      </span>
      <button type="button" class="btn-primary" @click="$emit('open-auth', 'login')">
        立即登录
      </button>
    </div>

    <template v-else>
      <div class="privacy-hero-banner">
        <div class="icon-inline" style="gap: 10px">
          <AppIcon name="shield-check" :size="18" />
          <div>
            <div style="font-size: 13.5px; font-weight: 700">私密内容已与公开广场严格隔离</div>
            <div class="card-meta" style="margin-top: 2px">
              仅当前账号本人鉴权可见，支持随时转为社区公开或彻底删除
            </div>
          </div>
        </div>
        <div class="privacy-stats-strip">
          <span class="vis-badge private icon-inline">
            <AppIcon name="file-text" :size="12" />
            <span>私密帖子 {{ privatePosts.length }} 篇</span>
          </span>
          <span class="vis-badge private icon-inline">
            <AppIcon name="sparkles" :size="12" />
            <span>私密日常 {{ privateNotes.length }} 条</span>
          </span>
        </div>
      </div>

      <div class="toolbar-filter">
        <div class="filter-pills-row">
          <button
            type="button"
            class="filter-pill"
            :class="{ active: spaceFilter === 'all' }"
            @click="spaceFilter = 'all'"
          >
            全部 ({{ privatePosts.length + privateNotes.length }})
          </button>
          <button
            type="button"
            class="filter-pill"
            :class="{ active: spaceFilter === 'posts' }"
            @click="spaceFilter = 'posts'"
          >
            私密帖子 ({{ privatePosts.length }})
          </button>
          <button
            type="button"
            class="filter-pill"
            :class="{ active: spaceFilter === 'notes' }"
            @click="spaceFilter = 'notes'"
          >
            私密日常 ({{ privateNotes.length }})
          </button>
        </div>
      </div>

      <div class="col-gap" style="gap: 24px">
        <div v-if="showPostsSection">
          <h3 class="sub-heading">私密帖子（{{ privatePosts.length }} 篇）</h3>
          <div v-if="privatePosts.length === 0" class="empty-state">暂无私密帖子</div>
          <div v-else class="pyq-feed">
            <article v-for="post in privatePosts" :key="post.id" class="pyq-item">
              <div class="pyq-avatar private-av">
                <AppIcon name="lock" :size="19" />
              </div>
              <div class="pyq-body">
                <div class="pyq-top">
                  <span class="pyq-author">{{ post.author_name }}</span>
                  <span class="vis-badge private icon-inline">
                    <AppIcon name="lock" :size="12" />
                    <span>仅自己可见</span>
                  </span>
                </div>
                <h3 class="pyq-title" @click="$emit('read-post', post)">{{ post.title }}</h3>
                <p class="pyq-content clamped">{{ post.content }}</p>
                <div class="pyq-footer">
                  <span>{{ formatTime(post.created_at) }}</span>
                  <div class="pyq-actions">
                    <button
                      type="button"
                      class="btn-mini icon-inline"
                      @click="$emit('read-post', post)"
                    >
                      <AppIcon name="maximize" :size="12" />
                      <span>展开全文</span>
                    </button>
                    <button
                      type="button"
                      class="btn-mini icon-inline"
                      @click="$emit('toggle-post-visibility', post)"
                    >
                      <AppIcon name="globe" :size="12" />
                      <span>转为社区公开</span>
                    </button>
                    <button
                      type="button"
                      class="btn-danger-sm icon-inline"
                      @click="$emit('delete-post', post.id)"
                    >
                      <AppIcon name="trash" :size="12" />
                      <span>删除</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div v-if="showNotesSection">
          <h3 class="sub-heading">私密日常（{{ privateNotes.length }} 条）</h3>
          <div v-if="privateNotes.length === 0" class="empty-state">暂无私密日常</div>
          <div v-else class="feed-list">
            <div v-for="note in privateNotes" :key="note.id" class="moment-card">
              <div class="card-meta">
                <div class="row-gap">
                  <span class="vis-badge private icon-inline">
                    <AppIcon name="lock" :size="12" />
                    <span>私密</span>
                  </span>
                  <span class="mood-badge">{{ note.mood || "日常" }}</span>
                </div>
                <div class="row-gap">
                  <span>{{ formatTime(note.created_at) }}</span>
                  <button
                    type="button"
                    class="btn-mini icon-inline"
                    @click="$emit('toggle-note-visibility', note)"
                  >
                    <AppIcon name="globe" :size="12" />
                    <span>转为公开</span>
                  </button>
                  <button
                    type="button"
                    class="btn-danger-sm icon-inline"
                    @click="$emit('delete-note', note.id)"
                  >
                    <AppIcon name="trash" :size="12" />
                    <span>删除</span>
                  </button>
                </div>
              </div>
              <p class="card-text">{{ note.content }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>
