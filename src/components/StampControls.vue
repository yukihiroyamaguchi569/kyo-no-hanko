<script setup lang="ts">
import { DATE_FORMATS } from '../date/dateFormat'
import { EXPORT_SIZES, FONT_OPTIONS, type StampSettings } from '../stamp/settings'
import { LIMITS } from '../stamp/settingsStore'

const settings = defineModel<StampSettings>('settings', { required: true })
const isoDate = defineModel<string>('isoDate', { required: true })

defineEmits<{ resetDate: [] }>()
</script>

<template>
  <form class="controls" @submit.prevent>
    <label>
      上の段
      <input v-model="settings.top" type="text" :maxlength="LIMITS.textLength" />
    </label>
    <label>
      日付
      <span class="row">
        <input v-model="isoDate" type="date" required />
        <button type="button" class="button" @click="$emit('resetDate')">今日にもどす</button>
      </span>
    </label>
    <label>
      日付の書式
      <select v-model="settings.dateFormat">
        <option v-for="format in DATE_FORMATS" :key="format.id" :value="format.id">
          {{ format.label }}
        </option>
      </select>
    </label>
    <label>
      下の段
      <input v-model="settings.bottom" type="text" :maxlength="LIMITS.textLength" />
    </label>
    <label>
      文字の大きさ（{{ settings.fontSize }}）
      <input
        v-model.number="settings.fontSize"
        type="range"
        :min="LIMITS.fontSize.min"
        :max="LIMITS.fontSize.max"
      />
    </label>
    <label>
      枠の太さ（{{ settings.borderWidth }}）
      <input
        v-model.number="settings.borderWidth"
        type="range"
        :min="LIMITS.borderWidth.min"
        :max="LIMITS.borderWidth.max"
      />
    </label>
    <label>
      色
      <input v-model="settings.color" type="color" />
    </label>
    <label>
      フォント
      <select v-model="settings.font">
        <option v-for="font in FONT_OPTIONS" :key="font.id" :value="font.id">
          {{ font.label }}
        </option>
      </select>
    </label>
    <label>
      画像の大きさ
      <select v-model.number="settings.exportSize">
        <option v-for="size in EXPORT_SIZES" :key="size.px" :value="size.px">
          {{ size.label }}
        </option>
      </select>
    </label>
  </form>
</template>

<style scoped>
.controls {
  display: grid;
  gap: 26px;
  min-width: 0;
}
/* The button moves below the date before the date gets cut off. */
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.row input {
  flex: 999 1 250px;
  width: auto;
}
.row .button {
  flex: 1 0 auto;
}
input[type='range'] {
  width: 100%;
  height: 64px;
  margin: 0;
  accent-color: var(--action);
}
</style>
