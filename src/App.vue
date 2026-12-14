<script setup lang="ts">
import { computed } from 'vue'
import { formatDate } from './date/dateFormat'
import { systemClock, todayFrom } from './date/localDate'
import { DEFAULT_SETTINGS, fontFamilyOf } from './stamp/settings'
import { buildStampSvg, svgToDataUrl } from './stamp/stampSvg'

const PREVIEW_SIZE = 240

const today = todayFrom(systemClock)
const settings = DEFAULT_SETTINGS

const previewUrl = computed(() =>
  svgToDataUrl(
    buildStampSvg(
      { top: settings.top, date: formatDate(today, settings.dateFormat), bottom: settings.bottom },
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
    <img :src="previewUrl" :width="PREVIEW_SIZE" :height="PREVIEW_SIZE" alt="はんこの見本" />
  </main>
</template>
