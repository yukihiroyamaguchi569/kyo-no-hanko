<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import StampActions from './components/StampActions.vue'
import StampControls from './components/StampControls.vue'
import { formatDate } from './date/dateFormat'
import { parseIsoDate, systemClock, todayFrom, toIsoDate } from './date/localDate'
import { exportFileName } from './stamp/exportImage'
import { createMeasureText } from './stamp/measureText'
import { fontFamilyOf } from './stamp/settings'
import { browserStorage, loadSettings, saveSettings } from './stamp/settingsStore'
import { buildStampSvg, svgToDataUrl } from './stamp/stampSvg'

const PREVIEW_SIZE = 480
const measureText = createMeasureText()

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

const stampSvg = (sizePx: number) =>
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
      background: settings.background,
    },
    sizePx,
    measureText,
  )
const previewUrl = computed(() => svgToDataUrl(stampSvg(PREVIEW_SIZE)))
const exportSvg = computed(() => stampSvg(settings.exportSize))
const fileName = computed(() => exportFileName(stampDate.value))
</script>

<template>
  <main>
    <h1>きょうのはんこ</h1>
    <div class="layout">
      <section>
        <img :src="previewUrl" alt="はんこの見本" />
        <StampActions :svg="exportSvg" :size-px="settings.exportSize" :file-name="fileName" />
      </section>
      <StampControls
        v-model:settings="settings"
        v-model:iso-date="isoDate"
        @reset-date="resetDate"
      />
    </div>
  </main>
</template>

<style scoped>
main {
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 32px 56px;
}
h1 {
  margin: 0 0 28px;
  font-size: 32px;
  line-height: 1.3;
}
.layout {
  display: grid;
  grid-template-columns: 440px minmax(0, 1fr);
  gap: 56px;
  align-items: start;
}
/* The checks show through only where the image is transparent. */
img {
  background: repeating-conic-gradient(#ebebeb 0 25%, #fff 0 50%) 0 0 / 24px 24px;
  display: block;
  width: 100%;
  max-width: 360px;
  height: auto;
  margin: 0 auto 28px;
}
@media (max-width: 900px) {
  main {
    padding: 20px 20px 48px;
  }
  h1 {
    margin-bottom: 16px;
    font-size: 28px;
  }
  .layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
  img {
    max-width: 270px;
  }
}
</style>
