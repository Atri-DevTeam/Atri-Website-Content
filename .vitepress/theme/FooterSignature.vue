<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const signature = ref<HTMLButtonElement | null>(null)
let observer: IntersectionObserver | undefined
let motionPreference: MediaQueryList | undefined
let animations: Animation[] = []
let played = false

function finish() {
  animations.forEach(animation => animation.cancel())
  animations = []
  signature.value?.querySelectorAll('path').forEach(path => {
    path.style.strokeDasharray = ''
    path.style.strokeDashoffset = ''
  })
}

function replay() {
  finish()
  if (motionPreference?.matches || !signature.value) return
  let delay = 0
  for (const path of signature.value.querySelectorAll('path')) {
    const length = path.getTotalLength()
    const duration = Math.max(160, length * 5.5)
    path.style.strokeDasharray = String(length)
    path.style.strokeDashoffset = String(length)
    animations.push(
      path.animate(
        [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
        { duration, delay, fill: 'forwards', easing: 'ease-in-out' },
      ),
    )
    delay += duration + 55
  }
}

function onMotionChange() {
  if (motionPreference?.matches) finish()
}

onMounted(() => {
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionPreference.addEventListener('change', onMotionChange)
  observer = new IntersectionObserver(
    entries => {
      if (!played && entries.some(entry => entry.isIntersecting)) {
        played = true
        replay()
        observer?.disconnect()
      }
    },
    { threshold: 0.5 },
  )
  if (signature.value) observer.observe(signature.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  motionPreference?.removeEventListener('change', onMotionChange)
  finish()
})
</script>

<template>
  <div class="footer-signature">
    <button
      ref="signature"
      class="footer-signature-replay"
      type="button"
      aria-label="重播 YZ_Ljc_ 签名动画"
      title="点击重播签名"
      @click="replay"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 310 106" width="310" height="106" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M 20 29 C 16 16 25 16 28 28 C 31 42 32 53 40 51 C 49 49 56 30 61 20" />
          <path d="M 60 22 C 54 39 49 60 43 75 C 39 85 29 89 25 82 C 21 75 30 64 49 59 C 58 56 65 53 72 49" />
          <path d="M 73 29 C 82 22 98 22 107 25 C 98 38 80 55 70 67 C 84 60 95 58 103 62 C 110 66 100 72 96 67" />
          <path d="M 111 77 C 121 77 131 76 142 75" />
          <path d="M 147 65 C 159 51 178 31 178 19 C 178 10 168 15 161 28 C 153 44 153 59 145 69 C 141 74 134 73 137 67 C 142 58 157 65 170 67 C 180 68 185 65 189 60" />
          <path d="M 201 43 C 198 56 194 75 188 85 C 183 94 174 93 175 85 C 176 77 192 72 205 66" />
          <path d="M 205 29 C 204 31 204 32 203 33" />
          <path d="M 233 49 C 235 42 228 39 222 44 C 213 51 208 64 214 68 C 219 72 231 66 241 58" />
          <path d="M 247 77 C 260 76 278 74 290 75" />
        </g>
      </svg>
    </button>
    <a
      class="footer-signature-credit"
      href="https://lipiston.top/posts/default/yohaku-signature"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="查看 Yohaku 签名动画介绍（新窗口）"
      title="查看签名动画介绍"
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 11 12 4M5 4h7v7" />
      </svg>
    </a>
  </div>
</template>

<style scoped>
.footer-signature {
  display: flex;
  align-items: flex-end;
  gap: 5px;
  flex: 0 1 172px;
  width: 172px;
  min-width: 0;
  max-width: 100%;
  margin: 0 0 0 auto;
  color: var(--vp-c-text-1);
}

.footer-signature-replay {
  display: block;
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  opacity: 0.9;
  cursor: pointer;
  transition: opacity 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.footer-signature-replay svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.footer-signature-credit {
  display: grid;
  place-items: center;
  flex: 0 0 20px;
  height: 20px;
  margin-bottom: 4px;
  padding: 0;
  border-radius: 4px;
  color: inherit;
  opacity: 0.4;
  transition: opacity 0.2s;
}

.footer-signature-credit svg {
  width: 13px;
  height: 13px;
}

.footer-signature-replay:hover,
.footer-signature-credit:hover {
  opacity: 1;
}

@media (max-width: 680px) {
  .footer-signature {
    flex-basis: 156px;
    width: 156px;
  }
}
</style>
