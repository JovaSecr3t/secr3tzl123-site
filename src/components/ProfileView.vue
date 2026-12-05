<script setup lang="ts">
import type { UserStatus } from "../types/community";
import { formatTime, getInitials, getStatusLabel } from "../utils/community";
import AppIcon from "./AppIcon.vue";

defineProps<{
  userId: string | null;
  userUid: number | null;
  userPersonalId: string;
  personalIdChanged: boolean;
  nextPersonalIdChangeAt: string | null;
  userEmail: string | null;
  userStatus: UserStatus;
  isAdmin: boolean;
  isDisabledUser: boolean;
  profileNameInput: string;
  savingProfile: boolean;
  profileIdInput: string;
  savingPersonalId: boolean;
}>();

defineEmits<{
  (e: "update:profileNameInput", value: string): void;
  (e: "update:profileIdInput", value: string): void;
  (e: "copy", val: string | number | null, label: string): void;
  (e: "update-personal-id"): void;
  (e: "update-username"): void;
}>();
</script>

<template>
  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title icon-inline">
          <AppIcon name="user" :size="19" />
          <span>用户中心</span>
        </h2>
        <p class="section-sub">管理你的专属 UID、个人 ID（每 7 天可改 1 次）与显示用户名</p>
      </div>
      <div class="row-gap">
        <span class="status-badge" :class="userStatus">{{ getStatusLabel(userStatus) }}</span>
        <span class="vis-badge icon-inline" :class="isAdmin ? 'public' : 'private'">
          <AppIcon :name="isAdmin ? 'shield' : 'user'" :size="12" />
          <span>{{ isAdmin ? "管理员" : "普通用户" }}</span>
        </span>
      </div>
    </div>

    <div class="profile-grid">
      <!-- 左侧身份名片卡 -->
      <aside class="profile-identity-card">
        <div class="profile-avatar-lg">
          {{ getInitials(profileNameInput || userPersonalId || "U") }}
        </div>
        <div>
          <div style="font-size: 17px; font-weight: 800; overflow-wrap: anywhere">
            {{ profileNameInput || userPersonalId || "社区成员" }}
          </div>
          <div class="card-meta" style="margin-top: 4px">
            绑定邮箱：{{ userEmail || "未填写" }}
          </div>
        </div>

        <div class="row-gap" style="justify-content: center">
          <span class="status-badge" :class="userStatus">{{ getStatusLabel(userStatus) }}</span>
          <span class="vis-badge icon-inline" :class="isAdmin ? 'public' : 'private'">
            <AppIcon :name="isAdmin ? 'shield' : 'user'" :size="12" />
            <span>{{ isAdmin ? "管理员" : "普通用户" }}</span>
          </span>
        </div>

        <div class="col-gap" style="width: 100%; gap: 10px; text-align: left">
          <div class="copy-row">
            <span>专属 UID：<span class="uid-tag">#{{ userUid }}</span></span>
            <button
              type="button"
              class="btn-mini icon-inline"
              @click="$emit('copy', userUid, '专属 UID')"
            >
              <AppIcon name="copy" :size="12" />
              <span>复制 UID</span>
            </button>
          </div>

          <div class="copy-row">
            <span>个人 ID：<code class="id-code">{{ userPersonalId }}</code></span>
            <button
              type="button"
              class="btn-mini icon-inline"
              @click="$emit('copy', userPersonalId, '个人 ID')"
            >
              <AppIcon name="copy" :size="12" />
              <span>复制 ID</span>
            </button>
          </div>
        </div>
      </aside>

      <!-- 右侧分组编辑面板 -->
      <div class="profile-cards-col">
        <div class="composer-form" style="margin-bottom: 0">
          <div>
            <h3 class="sub-heading icon-inline" style="margin-bottom: 4px; color: var(--text-main)">
              <AppIcon name="hash" :size="15" />
              <span>个人 ID（每 7 天可改 1 次）</span>
            </h3>
            <p class="card-meta">
              可用于登录与身份识别，支持 3~24 位字母、数字、下划线（_）或短横线（-），每 7 天允许修改一次
            </p>
          </div>

          <div v-if="userId === 'admin_root'" class="notice-bar">
            <span class="icon-inline">
              <AppIcon name="shield-check" :size="14" />
              <span>系统默认管理员个人 ID（admin_root）受保护，不可修改。</span>
            </span>
          </div>
          <div v-else-if="personalIdChanged" class="notice-bar">
            <span class="icon-inline">
              <AppIcon name="clock" :size="14" />
              <span>
                个人 ID 修改冷却中（每 7 天限改 1 次）{{
                  nextPersonalIdChangeAt ? `，下次可修改时间：${formatTime(nextPersonalIdChangeAt)}` : ""
                }}
              </span>
            </span>
          </div>
          <form v-else class="row-gap" @submit.prevent="$emit('update-personal-id')">
            <input
              :value="profileIdInput"
              type="text"
              maxlength="24"
              class="field-input"
              style="flex: 1; min-width: 180px"
              :disabled="isDisabledUser"
              placeholder="自定义个人 ID（3~24 位字母/数字/_/-，每 7 天可改一次）"
              @input="$emit('update:profileIdInput', ($event.target as HTMLInputElement).value)"
            />
            <button
              type="submit"
              class="btn-primary"
              style="white-space: nowrap"
              :disabled="
                savingPersonalId ||
                isDisabledUser ||
                !profileIdInput.trim() ||
                profileIdInput.trim() === userPersonalId
              "
            >
              {{ savingPersonalId ? "保存中..." : "修改个人 ID" }}
            </button>
          </form>
        </div>

        <div class="composer-form" style="margin-bottom: 0">
          <div>
            <h3 class="sub-heading icon-inline" style="margin-bottom: 4px; color: var(--text-main)">
              <AppIcon name="edit" :size="15" />
              <span>显示用户名与绑定邮箱</span>
            </h3>
            <p class="card-meta">绑定邮箱：{{ userEmail || "未填写" }}</p>
          </div>

          <form class="col-gap" @submit.prevent="$emit('update-username')">
            <input
              :value="profileNameInput"
              type="text"
              maxlength="20"
              class="field-input"
              :disabled="isDisabledUser"
              placeholder="输入新的用户名（2~20 字，不可重复）"
              @input="$emit('update:profileNameInput', ($event.target as HTMLInputElement).value)"
            />
            <div class="flex-end">
              <button
                type="submit"
                class="btn-primary"
                :disabled="savingProfile || isDisabledUser || !profileNameInput.trim()"
              >
                {{ savingProfile ? "保存中..." : "保存用户名" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>
