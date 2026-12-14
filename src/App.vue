<script setup lang="ts">
import { formatDate } from './date/dateFormat'
import { systemClock, todayFrom } from './date/localDate'

const today = formatDate(todayFrom(systemClock), 'dot')
</script>

<template>
  <main>
    <h1>きょうのはんこ</h1>
    <p>きょうは {{ today }}</p>
  </main>
</template>
