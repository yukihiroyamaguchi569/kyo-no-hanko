<script setup lang="ts">
import { DATE_FORMATS } from '../date/dateFormat'
import {
  BACKGROUND_OPTIONS,
  EXPORT_SIZES,
  FONT_OPTIONS,
  type StampSettings,
} from '../stamp/settings'
import { LIMITS } from '../stamp/settingsStore'
import ChoiceButtons from './ChoiceButtons.vue'
import SizeStepper from './SizeStepper.vue'

const FONTS = FONT_OPTIONS.map(({ id, label, family }) => ({
  value: id,
  label,
  fontFamily: family,
}))
const BACKGROUNDS = BACKGROUND_OPTIONS.map(({ id, label }) => ({ value: id, label }))
const SIZES = EXPORT_SIZES.map(({ px, label }) => ({ value: px, label }))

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
      下の段
      <input v-model="settings.bottom" type="text" :maxlength="LIMITS.textLength" />
    </label>
    <details>
      <summary class="button">見た目を変える</summary>
      <div class="looks">
        <label>
          日付の書式
          <select v-model="settings.dateFormat">
            <option v-for="format in DATE_FORMATS" :key="format.id" :value="format.id">
              {{ format.label }}
            </option>
          </select>
        </label>
        <label>
          色
          <input v-model="settings.color" type="color" />
        </label>
        <SizeStepper v-model="settings.fontSize" label="文字の大きさ" :range="LIMITS.fontSize" />
        <SizeStepper v-model="settings.borderWidth" label="枠の太さ" :range="LIMITS.borderWidth" />
        <ChoiceButtons v-model="settings.font" label="フォント" name="font" :options="FONTS" />
        <ChoiceButtons
          v-model="settings.exportSize"
          label="画像の大きさ"
          name="export-size"
          :options="SIZES"
        />
        <ChoiceButtons
          v-model="settings.background"
          label="背景"
          name="background"
          :options="BACKGROUNDS"
        />
      </div>
    </details>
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
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 24px;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary::after {
  width: 14px;
  height: 14px;
  content: '';
  border: solid;
  border-width: 0 4px 4px 0;
  transform: translateY(-4px) rotate(45deg);
}
[open] > summary::after {
  transform: translateY(4px) rotate(225deg);
}
/* Two columns at most, and one when a column would be narrower than 250px. */
.looks {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, max(250px, 50% - 12px)), 1fr));
  gap: 24px;
  padding-top: 24px;
}
</style>
