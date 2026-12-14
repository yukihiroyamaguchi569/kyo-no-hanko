<script setup lang="ts">
import { DATE_FORMATS } from '../date/dateFormat'
import { FONT_OPTIONS, type StampSettings } from '../stamp/settings'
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
        <button type="button" @click="$emit('resetDate')">今日にもどす</button>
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
  </form>
</template>

<style scoped>
.controls {
  display: grid;
  gap: 0.75rem;
  min-width: 16rem;
}
label {
  display: grid;
  gap: 0.25rem;
}
.row {
  display: flex;
  gap: 0.5rem;
}
</style>
