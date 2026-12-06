<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const activeSrc = ref('')
const activeAlt = ref('')

function close() {
  activeSrc.value = ''
  activeAlt.value = ''
}

function onDocumentClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null
  if (!target || target.tagName !== 'IMG') return
  const img = target as HTMLImageElement
  if (!img.closest('.vp-doc')) return
  if (img.closest('a, .no-zoom')) return
  const src = img.currentSrc || img.src
  if (!src) return
  activeSrc.value = src
  activeAlt.value = img.alt || ''
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && activeSrc.value) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="vp-lightbox-fade">
      <div
        v-if="activeSrc"
        class="vp-lightbox-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="activeAlt || '图片预览'"
        @click="close"
      >
        <img
          :src="activeSrc"
          :alt="activeAlt"
          class="vp-lightbox-img"
          @click.stop
        />
        <p v-if="activeAlt" class="vp-lightbox-caption" @click.stop>{{ activeAlt }}</p>
        <button
          type="button"
          class="vp-lightbox-close"
          aria-label="关闭预览"
          @click="close"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.vp-lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  background: rgba(15, 16, 22, 0.76);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  cursor: zoom-out;
}

.vp-lightbox-img {
  max-width: min(92vw, 1440px);
  max-height: 84vh;
  object-fit: contain;
  border-radius: 10px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
  cursor: default;
}

.vp-lightbox-caption {
  margin: 0;
  max-width: 80vw;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.82);
  text-align: center;
  cursor: default;
}

.vp-lightbox-close {
  position: fixed;
  top: 18px;
  right: 18px;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  background: rgba(24, 24, 30, 0.65);
  color: #fff;
  cursor: pointer;
  transition: background-color 0.18s ease, transform 0.18s ease;
}

.vp-lightbox-close:hover {
  background: rgba(24, 24, 30, 0.92);
  transform: scale(1.06);
}

.vp-lightbox-fade-enter-active,
.vp-lightbox-fade-leave-active {
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.vp-lightbox-fade-enter-active .vp-lightbox-img,
.vp-lightbox-fade-leave-active .vp-lightbox-img {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.vp-lightbox-fade-enter-from,
.vp-lightbox-fade-leave-to {
  opacity: 0;
}

.vp-lightbox-fade-enter-from .vp-lightbox-img,
.vp-lightbox-fade-leave-to .vp-lightbox-img {
  transform: scale(0.95);
}

@media (prefers-reduced-motion: reduce) {
  .vp-lightbox-fade-enter-active,
  .vp-lightbox-fade-leave-active,
  .vp-lightbox-fade-enter-active .vp-lightbox-img,
  .vp-lightbox-fade-leave-active .vp-lightbox-img,
  .vp-lightbox-close {
    transition: none;
  }
}
</style>
