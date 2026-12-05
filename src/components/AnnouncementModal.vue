<script setup lang="ts">
import AppIcon from "./AppIcon.vue";
import { formatTime } from "../utils/community";
import type { AnnouncementItem } from "../types/community";

defineProps<{
  activeAnnouncement: AnnouncementItem | null;
  showAllList: boolean;
  announcements: AnnouncementItem[];
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "select", ann: AnnouncementItem): void;
  (e: "back-to-list"): void;
}>();
</script>

<template>
  <div v-if="activeAnnouncement || showAllList" class="modal-backdrop" @click="emit('close')">
    <div class="modal-box modal-wide" @click.stop>
      <template v-if="activeAnnouncement">
        <div class="section-header" style="margin-bottom: 0">
          <div class="row-gap" style="gap: 8px">
            <span class="metric-icon accent" style="width: 34px; height: 34px; border-radius: 10px">
              <AppIcon name="megaphone" :size="17" />
            </span>
            <h2 class="section-title" style="font-size: 20px">{{ activeAnnouncement.title }}</h2>
          </div>
          <div class="row-gap">
            <button
              v-if="announcements.length > 1"
              type="button"
              class="btn-mini icon-inline"
              @click="emit('back-to-list')"
            >
              <AppIcon name="arrow-left" :size="12" />
              <span>全部公告</span>
            </button>
            <button type="button" class="modal-close-btn" title="关闭" @click="emit('close')">
              <AppIcon name="x" :size="17" />
            </button>
          </div>
        </div>

        <div class="card-meta">
          <div class="row-gap">
            <span v-if="activeAnnouncement.is_pinned" class="vis-badge public icon-inline">
              <AppIcon name="pin" :size="11" />
              <span>置顶公告</span>
            </span>
            <span class="vis-badge private icon-inline">
              <AppIcon name="shield" :size="11" />
              <span>官方发布 · {{ activeAnnouncement.author_name }}</span>
            </span>
          </div>
          <span>发布于 {{ formatTime(activeAnnouncement.created_at) }}</span>
        </div>

        <div class="card-text read-body">{{ activeAnnouncement.content }}</div>
      </template>

      <template v-else-if="showAllList">
        <div class="section-header" style="margin-bottom: 0">
          <h2 class="section-title icon-inline">
            <AppIcon name="megaphone" :size="19" />
            <span>全部站点公告与更新日志（{{ announcements.length }}）</span>
          </h2>
          <button type="button" class="modal-close-btn" title="关闭" @click="emit('close')">
            <AppIcon name="x" :size="17" />
          </button>
        </div>

        <div v-if="announcements.length === 0" class="empty-state">暂无站点公告</div>
        <div v-else class="feed-list">
          <button
            v-for="ann in announcements"
            :key="ann.id"
            type="button"
            class="moment-card"
            style="text-align: left; cursor: pointer"
            @click="emit('select', ann)"
          >
            <div class="card-meta">
              <div class="row-gap" style="gap: 8px">
                <span v-if="ann.is_pinned" class="vis-badge public icon-inline">
                  <AppIcon name="pin" :size="11" />
                  <span>置顶</span>
                </span>
                <strong style="font-size: 15px; color: var(--text-main)">{{ ann.title }}</strong>
              </div>
              <span>{{ ann.author_name }} · {{ formatTime(ann.created_at) }}</span>
            </div>
            <p class="blog-excerpt" style="margin-top: 2px">{{ ann.content }}</p>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
