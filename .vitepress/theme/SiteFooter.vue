<script setup lang="ts">
import { useSidebar } from 'vitepress/theme'
import FooterSignature from './FooterSignature.vue'

const { hasSidebar } = useSidebar()
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="atri-footer" :class="{ 'atri-footer--with-sidebar': hasSidebar }">
    <div class="atri-footer-inner">
      <div class="atri-footer-grid">
        <div class="atri-footer-col atri-footer-contacts">
          <h3 class="atri-footer-heading">联系方式</h3>
          <ul class="atri-footer-list">
            <li>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
              <a href="mailto:contact@yzljc.top">contact@yzljc.top</a>
            </li>
            <li>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              <a href="https://qm.qq.com/q/uRunsZRxII" target="_blank" rel="noopener noreferrer">社区交流群</a>
            </li>
            <li>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="18" height="13.5" rx="2.5" stroke="currentColor" stroke-width="1.6" />
                <rect x="6.5" y="2" width="3" height="4" rx="1" stroke="currentColor" stroke-width="1.4" />
                <rect x="14.5" y="2" width="3" height="4" rx="1" stroke="currentColor" stroke-width="1.4" />
                <circle cx="9" cy="11" r="1.3" fill="currentColor" />
                <circle cx="15" cy="11" r="1.3" fill="currentColor" />
                <path d="M9.5 14.5 Q12 16.5 14.5 14.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
              </svg>
              <a href="https://space.bilibili.com/592616376" target="_blank" rel="noopener noreferrer">哔哩哔哩</a>
            </li>
            <li>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
              <a href="https://github.com/yz-ljc" target="_blank" rel="noopener noreferrer">GitHub</a>
            </li>
          </ul>
          <img
            class="atri-footer-mascot"
            src="/atri-main.png"
            width="1024"
            height="1536"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable="false"
          />
        </div>

        <div class="atri-footer-col">
          <h3 class="atri-footer-heading">友情链接</h3>
          <ul class="atri-footer-list">
            <li>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
              <a href="https://lipiston.top" target="_blank" rel="noopener noreferrer">lipiston.top</a>
            </li>
          </ul>
          <h3 class="atri-footer-heading atri-footer-heading--sponsor">赞助链接</h3>
          <ul class="atri-footer-list">
            <li>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" /></svg>
              <a href="https://afdian.com/a/yzljc" target="_blank" rel="noopener noreferrer">爱发电</a>
            </li>
          </ul>
        </div>

        <div class="atri-footer-col atri-footer-intro">
          <h3 class="atri-footer-heading">关于本站</h3>
          <p class="atri-footer-about">
            © 2020–{{ currentYear }} YZ_Ljc_. All rights reserved.
          </p>
          <div class="atri-footer-details">
            <div class="atri-footer-beian">
              <a
                class="atri-footer-beian-link"
                href="https://beian.mps.gov.cn/#/query/webSearch?code=12010302002733"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img class="atri-footer-ga" src="/img/ga.png" width="15" height="15" alt="" loading="lazy" decoding="async" />
                <span>津公网安备 12010302002733 号</span>
              </a>
              <a
                class="atri-footer-beian-link"
                href="https://beian.miit.gov.cn/"
                target="_blank"
                rel="noopener noreferrer"
              >
                津ICP备2025039810号-1
              </a>
            </div>
            <FooterSignature />
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.atri-footer {
  position: relative;
  border-top: 1px solid var(--vp-c-gutter);
  background: var(--vp-c-bg-soft);
}

@media (min-width: 960px) {
  .atri-footer--with-sidebar {
    padding-left: var(--vp-sidebar-width);
  }
}

.atri-footer-inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 2rem 1.75rem 1.85rem;
}

.atri-footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr) minmax(0, 1.45fr);
  gap: 2rem clamp(1.5rem, 4vw, 3.5rem);
}

.atri-footer-col {
  min-width: 0;
}

.atri-footer-contacts {
  position: relative;
}

.atri-footer-mascot {
  display: none;
}

@media (min-width: 1080px) {
  .atri-footer-mascot {
    display: block;
    position: absolute;
    right: -12px;
    bottom: -20px;
    width: 104px;
    height: auto;
    pointer-events: none;
    user-select: none;
    opacity: 0.82;
    filter: saturate(0.78);
    mask-image: linear-gradient(to bottom, #000 84%, transparent 100%);
  }
}

.atri-footer-heading {
  margin: 0 0 0.75rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
  letter-spacing: 0.04em;
}

.atri-footer-heading--sponsor {
  margin-top: 1.15rem;
}

.atri-footer-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.4rem;
}

.atri-footer-list li {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  color: var(--vp-c-text-2);
  line-height: 1.7;
}

.atri-footer-list svg {
  flex-shrink: 0;
  opacity: 0.6;
}

.atri-footer-list a,
.atri-footer-beian-link {
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.2s;
}

.atri-footer-list a:hover,
.atri-footer-beian-link:hover {
  color: var(--vp-c-brand-1);
}

.atri-footer-about {
  max-width: 28rem;
  margin: 0;
  font-size: 0.78rem;
  color: var(--vp-c-text-2);
  line-height: 1.8;
}

.atri-footer-details {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 0.85rem;
}

.atri-footer-beian {
  display: grid;
  flex: 0 0 auto;
  justify-items: start;
  gap: 0.3rem;
}

.atri-footer-beian-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  color: var(--vp-c-text-3);
  line-height: 1.7;
}

.atri-footer-ga {
  flex-shrink: 0;
  width: 13px;
  height: 13px;
  object-fit: contain;
  opacity: 0.75;
}

@media (max-width: 800px) {
  .atri-footer-grid {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 1.5rem 2rem;
  }

  .atri-footer-intro {
    grid-column: 1 / -1;
  }
}

@media (max-width: 640px) {
  .atri-footer-inner {
    padding: 1.6rem 1.25rem;
  }

  .atri-footer-details {
    flex-wrap: wrap;
  }
}
</style>
