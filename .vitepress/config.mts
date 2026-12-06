import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type DefaultTheme } from 'vitepress'

const DOCS_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)))

const PINNED_FILES = new Map([
  ['介绍', 0],
  ['项目概述', 0],
  ['文档目录', 1],
  ['目录', 0],
  ['快速开始', 1],
  ['构建与开发', 2],
  ['配置', 3],
])

const PINNED_DIRS = new Map([
  ['框架', 0],
  ['QQ消息', 1],
  ['QQ消息组件', 2],
  ['QQ交互配置', 3],
  ['QQ群管理', 4],
  ['QQ频道帖子', 5],
  ['QQ官方机器人', 6],
  ['Napcat', 7],
])

function sortNames(a: string, b: string, pinned: Map<string, number>) {
  const pa = pinned.has(a) ? pinned.get(a)! : 999
  const pb = pinned.has(b) ? pinned.get(b)! : 999
  if (pa !== pb) return pa - pb
  return a.localeCompare(b, 'zh-CN', { numeric: true, sensitivity: 'base' })
}

function isIgnoredEntry(name: string) {
  return name.startsWith('.') || name === 'images' || name === 'node_modules' || name === 'public'
}

function buildSidebarItems(relDir: string, collapsed = false): DefaultTheme.SidebarItem[] {
  const fullDir = path.join(DOCS_ROOT, relDir)
  if (!fs.existsSync(fullDir)) return []

  const entries = fs.readdirSync(fullDir, { withFileTypes: true }).filter(e => !isIgnoredEntry(e.name))

  const files = entries
    .filter(e => e.isFile() && e.name.toLowerCase().endsWith('.md'))
    .map(e => e.name.replace(/\.md$/i, ''))
    .sort((a, b) => sortNames(a, b, PINNED_FILES))
    .map<DefaultTheme.SidebarItem>(stem => ({
      text: stem,
      link: `/${relDir}/${stem}`.replace(/\/+/g, '/'),
    }))

  const dirs = entries
    .filter(e => e.isDirectory())
    .map(e => e.name)
    .sort((a, b) => sortNames(a, b, PINNED_DIRS))
    .map<DefaultTheme.SidebarItem>(dirName => ({
      text: dirName,
      collapsed,
      items: buildSidebarItems(`${relDir}/${dirName}`, true),
    }))
    .filter(group => group.items && group.items.length > 0)

  return [...files, ...dirs]
}

const CUSTOM_EXTRA_CONTAINERS: Record<string, string> = {
  note: '记录',
  important: '重要',
  caution: '谨慎',
}

function registerCustomContainers(md: any) {
  // Normalize `:::warning Title` (without space) and ensure blank lines around
  // container fences outside code blocks so markdown-it always parses them cleanly.
  md.core.ruler.before('block', 'normalize-colon-containers', (state: any) => {
    const lines = state.src.split(/\r?\n/)
    const out: string[] = []
    let codeFence: string | null = null
    let containerDepth = 0
    let needBlankAfter = false

    const openRe = /^(\s*)(:{3,})\s*(info|tip|warning|danger|details|note|important|caution)(?=\s|$)(.*)$/
    const closeRe = /^(\s*)(:{3,})\s*$/

    for (const line of lines) {
      if (needBlankAfter) {
        if (line.trim() !== '') out.push('')
        needBlankAfter = false
      }

      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
      if (fenceMatch) {
        const marker = fenceMatch[1]
        if (!codeFence) {
          codeFence = marker
        } else if (marker[0] === codeFence[0] && marker.length >= codeFence.length) {
          codeFence = null
        }
        out.push(line)
        continue
      }

      if (codeFence) {
        out.push(line)
        continue
      }

      const openMatch = line.match(openRe)
      if (openMatch) {
        if (out.length > 0 && out[out.length - 1].trim() !== '') {
          out.push('')
        }
        out.push(`${openMatch[1]}${openMatch[2]} ${openMatch[3]}${openMatch[4]}`)
        containerDepth++
        continue
      }

      if (containerDepth > 0 && closeRe.test(line)) {
        out.push(line)
        containerDepth--
        needBlankAfter = true
        continue
      }

      out.push(line)
    }

    state.src = out.join('\n')
  })

  // Support extra containers (`note`, `important`, `caution`) in addition to VitePress built-ins
  md.block.ruler.before('fence', 'extra-custom-containers', (state: any, startLine: number, endLine: number, silent: boolean) => {
    const startPos = state.bMarks[startLine] + state.tShift[startLine]
    const maxPos = state.eMarks[startLine]
    const firstLine = state.src.slice(startPos, maxPos)
    const openMatch = firstLine.match(/^(:{3,})\s+(note|important|caution)(?:\s+(.*))?$/)
    if (!openMatch) return false
    if (silent) return true

    const marker = openMatch[1]
    const kind = openMatch[2]
    const title = (openMatch[3] || '').trim() || CUSTOM_EXTRA_CONTAINERS[kind]

    let nextLine = startLine + 1
    let foundClose = false
    while (nextLine < endLine) {
      const pos = state.bMarks[nextLine] + state.tShift[nextLine]
      const end = state.eMarks[nextLine]
      const line = state.src.slice(pos, end).trim()
      if (line.startsWith(marker) && /^:+$/.test(line)) {
        foundClose = true
        break
      }
      nextLine++
    }

    const oldParent = state.parentType
    const oldLineMax = state.lineMax
    state.parentType = 'container'
    state.lineMax = nextLine

    const openToken = state.push(`container_${kind}_open`, 'div', 1)
    openToken.block = true
    openToken.attrSet('class', `${kind} custom-block`)
    openToken.map = [startLine, nextLine]

    const titleOpen = state.push('paragraph_open', 'p', 1)
    titleOpen.attrSet('class', 'custom-block-title')
    const titleInline = state.push('inline', '', 0)
    titleInline.content = title
    titleInline.children = []
    state.push('paragraph_close', 'p', -1)

    state.md.block.tokenize(state, startLine + 1, nextLine)

    const closeToken = state.push(`container_${kind}_close`, 'div', -1)
    closeToken.block = true

    state.parentType = oldParent
    state.lineMax = oldLineMax
    state.line = foundClose ? nextLine + 1 : nextLine
    return true
  }, { alt: ['paragraph', 'reference', 'blockquote', 'list'] })
}

const minecraftAndOtherSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Minecraft',
    items: buildSidebarItems('Minecraft'),
  },
  {
    text: '其余内容',
    items: buildSidebarItems('其余内容'),
  },
]

const atriCoreSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '亚托莉机器人SDK',
    items: buildSidebarItems('亚托莉喵', false),
  },
]

export default defineConfig({
  lang: 'zh-CN',
  title: 'Atri-DevTeam主文档',
  description: 'YZ_Ljc_ Network 与 Atri-DevTeam 项目技术文档',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md'],
  ignoreDeadLinks: true,

  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/pic/pic_title.png' }],
  ],

  markdown: {
    container: {
      tipLabel: '提示',
      warningLabel: '警告',
      dangerLabel: '危险',
      infoLabel: '信息',
      detailsLabel: '详情',
    },
    config: (md) => {
      registerCustomContainers(md)
    },
  },

  themeConfig: {
    logo: '/pic/pic_title.png',
    siteTitle: 'Atri-DevTeam主文档',

    nav: [
      { text: '首页', link: '/' },
      { text: 'Minecraft', link: '/Minecraft/Hypixel Ban服', activeMatch: '^/Minecraft/' },
      { text: '亚托莉机器人SDK', link: '/亚托莉喵/介绍', activeMatch: '^/亚托莉喵/' },
      { text: '编辑说明', link: '/其余内容/页面编辑说明', activeMatch: '^/其余内容/' },
      { text: '返回主站', link: 'https://yzljc.top/' },
    ],

    sidebar: {
      '/亚托莉喵/': atriCoreSidebar,
      '/Minecraft/': minecraftAndOtherSidebar,
      '/其余内容/': minecraftAndOtherSidebar,
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    editLink: {
      pattern: 'https://github.com/Atri-DevTeam/Atri-Website-Content/edit/main/:path',
      text: '在 GitHub 上编辑此页',
    },

    outline: {
      label: '本页目录',
      level: [2, 3],
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    lastUpdated: {
      text: '最后更新于',
    },

    darkModeSwitchLabel: '主题切换',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '返回顶部',

    socialLinks: [
      { icon: 'github', link: 'https://github.com/Atri-DevTeam/Atri-Website-Content' },
    ],
  },
})
