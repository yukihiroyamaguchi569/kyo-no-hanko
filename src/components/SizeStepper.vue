<script setup lang="ts">
import { stepValue, type StepRange } from '../stamp/stepValue'

const props = defineProps<{ label: string; range: StepRange }>()
const value = defineModel<number>({ required: true })

const change = (direction: 1 | -1) => {
  value.value = stepValue(value.value, direction, props.range)
}
</script>

<template>
  <div class="field" role="group" :aria-label="label">
    <span>{{ label }}</span>
    <!-- aria-disabled, not disabled: the button keeps keyboard focus when it reaches the end. -->
    <div class="stepper">
      <button
        type="button"
        class="button"
        :aria-label="`${label}を減らす`"
        :aria-disabled="value <= range.min"
        @click="change(-1)"
      >
        −
      </button>
      <output>{{ value }}</output>
      <button
        type="button"
        class="button"
        :aria-label="`${label}を増やす`"
        :aria-disabled="value >= range.max"
        @click="change(1)"
      >
        ＋
      </button>
    </div>
  </div>
</template>

<style scoped>
.stepper {
  display: grid;
  grid-template-columns: 72px 1fr 72px;
  align-items: center;
  text-align: center;
}
.button {
  padding: 0;
  font-size: 34px;
  line-height: 1;
}
output {
  font-size: 28px;
}
</style>
