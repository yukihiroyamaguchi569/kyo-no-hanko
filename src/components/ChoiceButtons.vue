<script setup lang="ts" generic="T extends string | number">
defineProps<{
  label: string
  name: string
  options: readonly { value: T; label: string; fontFamily?: string }[]
}>()
const selected = defineModel<T>({ required: true })
</script>

<template>
  <div class="field" role="radiogroup" :aria-label="label">
    <span>{{ label }}</span>
    <div class="choices">
      <label v-for="option in options" :key="option.value">
        <input v-model="selected" type="radio" :name="name" :value="option.value" />
        <span class="button" :style="{ fontFamily: option.fontFamily }">{{ option.label }}</span>
      </label>
    </div>
  </div>
</template>

<style scoped>
.choices {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  gap: 10px;
}
label {
  position: relative;
}
input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
  opacity: 0;
}
.button {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  white-space: nowrap;
}
input:checked + .button {
  color: #fff;
  background: var(--action);
}
input:checked + .button::before {
  margin-right: 6px;
  content: '✓';
}
input:focus-visible + .button {
  outline: 4px solid var(--focus);
  outline-offset: 3px;
}
</style>
