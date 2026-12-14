<script setup lang="ts">
import { ref } from 'vue'
import { EXPORT_SIZES, type ExportSize } from '../stamp/settings'
import { canCopyImage, copyPng, downloadBlob, svgToPngBlob } from '../stamp/exportImage'

const props = defineProps<{ svg: string; fileName: string }>()
const exportSize = defineModel<ExportSize>('exportSize', { required: true })

const SAVE_HINT = '「画像として保存」で保存してから貼り付けてください。'
const copySupported = canCopyImage({
  clipboard: navigator.clipboard,
  ClipboardItem: globalThis.ClipboardItem,
})
const message = ref(
  copySupported ? '' : `このブラウザは画像のコピーに対応していません。${SAVE_HINT}`,
)

async function save() {
  try {
    downloadBlob(await svgToPngBlob(props.svg, exportSize.value), props.fileName)
    message.value = ''
  } catch {
    message.value = '画像を作れませんでした。'
  }
}

async function copy() {
  try {
    await copyPng(svgToPngBlob(props.svg, exportSize.value))
    message.value = 'コピーしました。Word や Excel に貼り付けられます。'
  } catch {
    message.value = `コピーできませんでした。${SAVE_HINT}`
  }
}
</script>

<template>
  <div class="actions">
    <label>
      画像の大きさ
      <select v-model.number="exportSize">
        <option v-for="size in EXPORT_SIZES" :key="size.px" :value="size.px">
          {{ size.label }}
        </option>
      </select>
    </label>
    <div class="buttons">
      <button type="button" @click="save">画像として保存</button>
      <button type="button" :disabled="!copySupported" @click="copy">コピー</button>
    </div>
    <p v-if="message" role="status">{{ message }}</p>
  </div>
</template>

<style scoped>
.actions {
  display: grid;
  gap: 0.75rem;
}
.buttons {
  display: flex;
  gap: 0.5rem;
}
</style>
