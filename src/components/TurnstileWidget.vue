<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import AppIcon from "./AppIcon.vue";

interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  theme?: "light" | "dark" | "auto";
  language?: string;
  size?: "normal" | "flexible" | "compact";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: (code?: string) => void;
}

interface TurnstileApi {
  ready?: (cb: () => void) => void;
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const props = withDefaults(
  defineProps<{
    siteKey: string;
    enabled: boolean;
    action?: string;
    theme?: "light" | "dark";
    modelValue?: string;
  }>(),
  {
    action: "login",
    theme: "dark",
    modelValue: "",
  }
);

const emit = defineEmits<{
  (e: "update:modelValue", token: string): void;
  (e: "error", msg: string): void;
}>();

const containerRef = ref<HTMLElement | null>(null);
const widgetId = ref<string | null>(null);
const status = ref<"idle" | "loading" | "ready" | "verified" | "error">("idle");
const errorText = ref<string>("");

let scriptPromise: Promise<void> | null = null;

function ensureTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]'
    );
    if (existing) {
      if (window.turnstile) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Turnstile 脚本加载失败")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("无法加载 Cloudflare Turnstile 验证脚本"));
    document.head.appendChild(script);
  });

  return scriptPromise;
}

function cleanupWidget(): void {
  if (widgetId.value && window.turnstile) {
    try {
      window.turnstile.remove(widgetId.value);
    } catch {
      // ignore cleanup errors
    }
  }
  widgetId.value = null;
}

function formatTurnstileError(code?: string): string {
  const c = String(code || "").trim();
  if (c === "110200") {
    return `当前域名（${window.location.hostname}）未添加到 Cloudflare Turnstile 允许域名列表（错误码 110200）`;
  }
  if (c === "110100" || c === "110110") {
    return `Turnstile 站点密钥无效或已停用（错误码 ${c}）`;
  }
  if (c === "110600" || c === "110620") {
    return `验证超时，请点击重试（错误码 ${c}）`;
  }
  return c ? `安全验证加载异常（错误码 ${c}），请点击重试` : "安全验证加载异常，请点击重试";
}

async function mountWidget(): Promise<void> {
  cleanupWidget();
  emit("update:modelValue", "");
  errorText.value = "";

  if (!props.enabled || !props.siteKey) {
    status.value = "idle";
    return;
  }

  status.value = "loading";
  try {
    await ensureTurnstileScript();
    if (!containerRef.value || !window.turnstile) return;

    const renderNow = () => {
      if (!containerRef.value || !window.turnstile) return;
      widgetId.value = window.turnstile.render(containerRef.value, {
        sitekey: props.siteKey,
        action: props.action,
        theme: props.theme,
        language: "zh-CN",
        size: "flexible",
        callback: (token: string) => {
          status.value = "verified";
          errorText.value = "";
          emit("update:modelValue", token);
        },
        "expired-callback": () => {
          status.value = "ready";
          emit("update:modelValue", "");
        },
        "error-callback": (code?: string) => {
          status.value = "error";
          errorText.value = formatTurnstileError(code);
          emit("update:modelValue", "");
          emit("error", errorText.value);
        },
      });
      status.value = "ready";
    };

    if (typeof window.turnstile.ready === "function") {
      window.turnstile.ready(renderNow);
    } else {
      renderNow();
    }
  } catch (err: unknown) {
    status.value = "error";
    errorText.value = err instanceof Error ? err.message : "安全验证初始化失败";
    emit("error", errorText.value);
  }
}

function reset(): void {
  emit("update:modelValue", "");
  if (widgetId.value && window.turnstile) {
    try {
      window.turnstile.reset(widgetId.value);
      status.value = "ready";
      errorText.value = "";
      return;
    } catch {
      // fall back to full remount
    }
  }
  void mountWidget();
}

defineExpose({ reset });

onMounted(() => {
  void mountWidget();
});

onBeforeUnmount(() => {
  cleanupWidget();
});

watch(
  () => [props.enabled, props.siteKey, props.theme, props.action],
  () => {
    void mountWidget();
  }
);
</script>

<template>
  <div class="cf-verify-card" :class="{ verified: status === 'verified', unconfigured: !enabled || !siteKey }">
    <div class="cf-verify-head">
      <span class="cf-verify-title">
        <AppIcon name="shield-check" :size="15" />
        <span>Cloudflare 人机安全验证</span>
      </span>
      <span v-if="enabled && siteKey" class="cf-verify-state" :class="status">
        {{
          status === "verified"
            ? "已通过"
            : status === "loading"
            ? "加载中..."
            : status === "error"
            ? "验证异常"
            : "请勾选验证"
        }}
      </span>
      <span v-else class="cf-verify-state pending">待配置密钥</span>
    </div>

    <template v-if="enabled && siteKey">
      <div ref="containerRef" class="cf-turnstile-slot" />
      <div v-if="status === 'error'" class="cf-verify-error">
        <span>{{ errorText }}</span>
        <button type="button" class="btn-mini" @click="reset">
          <AppIcon name="refresh" :size="13" />
          <span>重试</span>
        </button>
      </div>
    </template>

    <div v-else class="cf-verify-hint">
      <template v-if="siteKey">
        已配置站点密钥 <code>{{ siteKey }}</code>，请在 Cloudflare Pages 环境变量中添加加密的
        <code>TURNSTILE_SECRET</code> 后自动启用「确认您是真人」验证。
      </template>
      <template v-else>
        在 Cloudflare Pages 环境变量配置 <code>TURNSTILE_SITE_KEY</code> 与
        <code>TURNSTILE_SECRET</code> 后，此处将自动显示「确认您是真人」安全勾选框。
      </template>
    </div>
  </div>
</template>
