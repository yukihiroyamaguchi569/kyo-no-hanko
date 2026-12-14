<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import StampControls from './components/StampControls.vue'
import { formatDate } from './date/dateFormat'
import { parseIsoDate, systemClock, todayFrom, toIsoDate } from './date/localDate'
import { fontFamilyOf } from './stamp/settings'
import { browserStorage, loadSettings, saveSettings } from './stamp/settingsStore'
import { buildStampSvg, svgToDataUrl } from './stamp/stampSvg'

const PREVIEW_SIZE = 240

const storage = browserStorage()
const settings = reactive(loadSettings(storage))
watch(settings, (value) => saveSettings(storage, value), { deep: true })

// The date is never stored: every visit starts from today.
const isoDate = ref(toIsoDate(todayFrom(systemClock)))
const resetDate = () => {
  isoDate.value = toIsoDate(todayFrom(systemClock))
}
// A cleared or half-typed date field shows today until it holds a real date.
const stampDate = computed(() => parseIsoDate(isoDate.value) ?? todayFrom(systemClock))

const previewUrl = computed(() =>
  svgToDataUrl(
    buildStampSvg(
      {
        top: settings.top,
        date: formatDate(stampDate.value, settings.dateFormat),
        bottom: settings.bottom,
      },
      {
        color: settings.color,
        fontFamily: fontFamilyOf(settings.font),
        fontSize: settings.fontSize,
        borderWidth: settings.borderWidth,
      },
      PREVIEW_SIZE,
    ),
  ),
)
</script>

<template>
  <main>
    <h1>きょうのはんこ</h1>
    <div class="layout">
      <StampControls
        v-model:settings="settings"
        v-model:iso-date="isoDate"
        @reset-date="resetDate"
      />
      <img :src="previewUrl" :width="PREVIEW_SIZE" :height="PREVIEW_SIZE" alt="はんこの見本" />
    </div>
  </main>
</template>

<style scoped>
.layout {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  align-items: flex-start;
}
</style>
