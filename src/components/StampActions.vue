<script setup lang="ts">
import { ref } from 'vue'
import { canCopyImage, copyPng, downloadBlob, svgToPngBlob } from '../stamp/exportImage'

const props = defineProps<{ svg: string; sizePx: number; fileName: string }>()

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
    downloadBlob(await svgToPngBlob(props.svg, props.sizePx), props.fileName)
    message.value = ''
  } catch {
    message.value = '画像を作れませんでした。'
  }
}

async function copy() {
  try {
    await copyPng(svgToPngBlob(props.svg, props.sizePx))
    message.value = 'コピーしました。Word や Excel に貼り付けられます。'
  } catch {
    message.value = `コピーできませんでした。${SAVE_HINT}`
  }
}
</script>

<template>
  <div class="actions">
    <button type="button" class="button copy" :disabled="!copySupported" @click="copy">
      コピー
    </button>
    <button type="button" class="button save" @click="save">画像として保存</button>
    <p class="message" :class="{ shown: message }" role="status">{{ message }}</p>
  </div>
</template>

<style scoped>
.actions {
  display: grid;
  gap: 16px;
}
.copy {
  min-height: 88px;
  font-size: 32px;
}
.copy:enabled {
  color: #fff;
  background: var(--action);
}
.copy:enabled:hover {
  background: var(--action-dark);
}
.save {
  font-size: 24px;
}
/* The space is kept while empty, so a result does not push the fields down. */
.message {
  min-height: 100px;
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.5;
}
.shown {
  padding: 14px 18px;
  background: var(--tint);
  border-left: 8px solid var(--action);
}
@media (max-width: 900px) {
  .message {
    min-height: 88px;
    font-size: 20px;
  }
}
</style>
