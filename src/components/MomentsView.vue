<script setup lang="ts">
import AppIcon from "./AppIcon.vue";
import { formatTime } from "../utils/community";
import type { AuthMode, NoteItem } from "../types/community";

defineProps<{
  publicNotes: NoteItem[];
  isLoggedIn: boolean;
  isAdmin: boolean;
  isDisabledUser: boolean;
  noteContent: string;
  mood: string;
  noteIsPublic: boolean;
  publishingNote: boolean;
  moods: readonly string[];
}>();

const emit = defineEmits<{
  (e: "update:noteContent", value: string): void;
  (e: "update:mood", value: string): void;
  (e: "toggle-note-public"): void;
  (e: "publish-note"): void;
  (e: "open-auth", mode: AuthMode): void;
  (e: "toggle-note-visibility", note: NoteItem): void;
  (e: "delete-note", id: string): void;
}>();

function handleNoteInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement;
  emit("update:noteContent", target.value);
}
</script>

<template>
  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title">日常动态 · Moments</h2>
        <p class="section-sub">分享短动态，发布时可自由选择公开或仅自己可见</p>
      </div>
      <span class="card-meta">共 {{ publicNotes.length }} 条公开动态</span>
    </div>

    <form
      v-if="isLoggedIn"
      class="composer-form"
      @submit.prevent="emit('publish-note')"
    >
      <textarea
        :value="noteContent"
        class="field-textarea"
        :disabled="isDisabledUser"
        :placeholder="
          isDisabledUser
            ? '账号已被禁用，暂无法发布日常'
            : '此刻在想什么？记录一条日常...'
        "
        @input="handleNoteInput"
      />
      <div class="mood-bar">
        <div class="mood-pills">
          <button
            v-for="m in moods"
            :key="m"
            type="button"
            class="mood-pill"
            :class="{ active: mood === m }"
            @click="emit('update:mood', m)"
          >
            {{ m }}
          </button>
        </div>
        <div class="row-gap">
          <button
            type="button"
            class="vis-badge icon-inline"
            :class="noteIsPublic ? 'public' : 'private'"
            style="
              border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
              padding: 5px 12px;
              font-size: 12.5px;
            "
            @click="emit('toggle-note-public')"
          >
            <AppIcon :name="noteIsPublic ? 'globe' : 'lock'" :size="13" />
            <span>{{ noteIsPublic ? "公开可见" : "仅自己可见" }}</span>
          </button>
          <button
            type="submit"
            class="btn-primary icon-inline"
            :disabled="publishingNote || !noteContent.trim() || isDisabledUser"
          >
            <AppIcon name="send" :size="14" />
            <span>{{ publishingNote ? "发布中..." : "发布动态" }}</span>
          </button>
        </div>
      </div>
    </form>

    <div v-else class="notice-bar" style="margin-bottom: 20px">
      <span>登录后即可发布日常动态</span>
      <button
        type="button"
        class="btn-primary"
        @click="emit('open-auth', 'login')"
      >
        立即登录
      </button>
    </div>

    <div v-if="publicNotes.length === 0" class="empty-state">暂无公开动态</div>
    <div v-else class="feed-list">
      <div v-for="note in publicNotes" :key="note.id" class="moment-card">
        <div class="card-meta">
          <div class="row-gap">
            <span class="mood-badge">{{ note.mood || "日常" }}</span>
            <span>{{ note.author_name }}</span>
            <span v-if="note.author_uid" class="uid-tag">
              #{{ note.author_uid }}
            </span>
          </div>
          <div class="row-gap">
            <span>{{ formatTime(note.created_at) }}</span>
            <button
              v-if="note.is_mine"
              type="button"
              class="btn-mini icon-inline"
              @click="emit('toggle-note-visibility', note)"
            >
              <AppIcon name="lock" :size="12" />
              <span>设为私密</span>
            </button>
            <button
              v-if="note.is_mine || isAdmin"
              type="button"
              class="btn-danger-sm icon-inline"
              @click="emit('delete-note', note.id)"
            >
              <AppIcon name="trash" :size="12" />
              <span>{{ note.is_mine ? "删除" : "管理员删除" }}</span>
            </button>
          </div>
        </div>
        <p class="card-text">{{ note.content }}</p>
      </div>
    </div>
  </section>
</template>
