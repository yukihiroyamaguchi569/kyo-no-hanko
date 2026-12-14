import { defineConfig } from 'vitest/config'

// Run tests in Japan time so a UTC-based date bug (the previous day before 9:00) fails.
process.env.TZ = 'Asia/Tokyo'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
})
