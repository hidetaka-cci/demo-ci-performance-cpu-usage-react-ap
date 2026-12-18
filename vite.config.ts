import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const useCircleCiCoverage = Boolean(process.env.CIRCLECI_COVERAGE)
// Smarter Testing など、呼び出し側が atom ごとの junit 出力先を指定できるよう
// 環境変数でパスを上書き可能にする。未指定時は従来通り test-results/junit.xml。
const junitOutputFile = process.env.VITEST_JUNIT_OUTPUT_FILE ?? 'test-results/junit.xml'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // App 統合テストは numRuns=500 × full render で重いため余裕を持たせる
    testTimeout: 60000,
    // Smarter Testing の analysis フェーズ (CIRCLECI_COVERAGE 時のみ)
    ...(useCircleCiCoverage
      ? {
          runner: '@circleci/vitest-circleci-coverage/runner',
          reporters: ['@circleci/vitest-circleci-coverage/reporter'],
        }
      : {
          // CI では junit レポーターで XML を出力、ローカルでは verbose のみ
          reporters: process.env.CI
            ? [['verbose'], ['junit', { outputFile: junitOutputFile, suiteName: 'PBT Suite' }]]
            : ['verbose'],
        }),
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
})
