// lowkey — the fun bits

// ---- data ----
const PROJECTS = [
  {
    name: 'animdle',
    emoji: '🎌',
    desc: 'wordle, but you guess the anime. daily puzzle, zero mercy.',
    tags: ['javascript', 'daily puzzle'],
    live: 'https://wyldn.github.io/animdle/',
    src: 'https://github.com/Wyldn/animdle',
  },
  {
    name: 'rpgdle',
    emoji: '🎲',
    desc: 'an rng dungeon crawler where the dice hate you personally.',
    tags: ['javascript', 'rng', 'game'],
    live: 'https://wyldn.github.io/rpgdle/',
    src: 'https://github.com/Wyldn/rpgdle',
  },
  {
    name: 'quote-me',
    emoji: '💬',
    desc: 'one click, one quote. wisdom, humor, and the occasional roast.',
    tags: ['javascript', 'api'],
    live: 'https://wyldn.github.io/Quote-Me/',
    src: 'https://github.com/Wyldn/Quote-Me',
  },
  {
    name: 'stocks-alert-discord',
    emoji: '📈',
    desc: 'market alerts piped straight into discord, so the losses arrive in real time.',
    tags: ['python', 'discord'],
    src: 'https://github.com/Wyldn/stocks-alert-discord',
  },
  {
    name: 'travel-assistant',
    emoji: '🧭',
    desc: 'a python sidekick for planning trips that mostly stay imaginary.',
    tags: ['python'],
    src: 'https://github.com/Wyldn/travel-assistant',
  },
]

const LAB = [
  ['clip-compiler', 'discord clip compiler — subtitles, avatar overlays, ai highlight picking'],
  ['dungeontogether', 'co-op dungeon crawler experiment'],
  ['anime-discord-bot', 'anime tools for servers that needed more anime'],
  ['riot-tracker-bot', 'league match tracking, for accountability reasons'],
  ['ai-sports-betting-bot', 'odds cruncher. results: educational'],
  ['stockalerts-bot', 'the market, but louder'],
]

const ROTATIONS = [
  'manhwa readers', 'discord bots', 'daily puzzles', 'dungeon crawlers',
  'stock alerts', 'side quests',
]

// ---- render cards ----
const grid = document.getElementById('grid')
grid.innerHTML = PROJECTS.map((p) => `
  <a class="card" href="${p.live || p.src}" target="_blank" rel="noreferrer">
    <span class="card-emoji">${p.emoji}</span>
    <div class="card-top"><h3>${p.name}</h3>${p.live ? '<span class="badge live">live</span>' : ''}</div>
    <p>${p.desc}</p>
    <div class="tags mono">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div>
    <span class="card-links mono">
      ${p.live ? '<span class="link">play ↗</span>' : ''}
      <span class="link alt" data-href="${p.src}">source</span>
    </span>
  </a>`).join('')

document.getElementById('lab-list').innerHTML = LAB.map(([name, desc]) => `
  <div class="lab-row">
    <span class="lab-name">${name}</span>
    <span class="lab-desc">${desc}</span>
    <span class="badge private">private</span>
  </div>`).join('')

// "source" links inside card links
document.querySelectorAll('[data-href]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    window.open(el.dataset.href, '_blank', 'noreferrer')
  })
})

// ---- hero rotator ----
const rotator = document.getElementById('rotator')
let ri = 0
function rotate() {
  const next = ROTATIONS[(ri = (ri + 1) % ROTATIONS.length)]
  let i = rotator.textContent.length
  const del = setInterval(() => {
    rotator.textContent = rotator.textContent.slice(0, --i)
    if (i <= 0) {
      clearInterval(del)
      let j = 0
      const type = setInterval(() => {
        rotator.textContent = next.slice(0, ++j)
        if (j >= next.length) clearInterval(type)
      }, 45)
    }
  }, 28)
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(rotate, 3600)

// ---- cursor glow ----
addEventListener('pointermove', (e) => {
  document.documentElement.style.setProperty('--mx', e.clientX + 'px')
  document.documentElement.style.setProperty('--my', e.clientY + 'px')
})

// ---- live github stats ----
;(async () => {
  const el = document.getElementById('stats')
  try {
    const repos = await (await fetch('https://api.github.com/users/Wyldn/repos?per_page=100')).json()
    const pub = repos.length
    const stars = repos.reduce((n, r) => n + (r.stargazers_count || 0), 0)
    const langs = new Set(repos.map((r) => r.language).filter(Boolean)).size
    el.innerHTML = `<b>${pub}</b> public repos · <b>${stars}</b> stars · <b>${langs}</b> languages · all vibes`
  } catch {
    el.textContent = 'github stats offline — the vibes remain'
  }
})()

// ---- terminal ----
const term = document.getElementById('terminal')
const out = document.getElementById('term-out')
const input = document.getElementById('term-in')

const FILES = [...PROJECTS.map((p) => p.name), 'yeonjae']
const OPENABLE = Object.fromEntries([
  ['yeonjae', 'https://yeonjae-rouge.vercel.app'],
  ...PROJECTS.filter((p) => p.live).map((p) => [p.name, p.live]),
])

const CMDS = {
  help: () => `commands: <span class="vio">ls</span>, <span class="vio">open &lt;project&gt;</span>, <span class="vio">whoami</span>, <span class="vio">stack</span>, <span class="vio">clear</span>, <span class="vio">exit</span>`,
  ls: () => FILES.map((f) => `<span class="vio">${f}/</span>`).join('  '),
  whoami: () => `lowkey. that's it. that's the doxx.`,
  stack: () => `react · vite · python · supabase · whatever the project wants`,
  sudo: () => `<span class="dim">nice try.</span>`,
  exit: () => (toggleTerm(false), ''),
  clear: () => ((out.innerHTML = ''), ''),
}

function print(html, cls = '') {
  if (!html) return
  const div = document.createElement('div')
  if (cls) div.className = cls
  div.innerHTML = html
  out.appendChild(div)
  out.scrollTop = out.scrollHeight
}

function run(raw) {
  const line = raw.trim().toLowerCase()
  print(`<span class="dim">$ ${raw}</span>`)
  if (!line) return
  const [cmd, ...args] = line.split(/\s+/)
  if (cmd === 'open') {
    const target = OPENABLE[args[0]]
    if (target) {
      print(`opening <span class="ok">${args[0]}</span> …`)
      window.open(target, '_blank', 'noreferrer')
    } else {
      print(`can't open '${args[0] || ''}' — try: ${Object.keys(OPENABLE).join(', ')}`)
    }
    return
  }
  const fn = CMDS[cmd]
  print(fn ? fn() : `command not found: ${cmd} <span class="dim">(try 'help')</span>`)
}

function toggleTerm(show) {
  term.classList.toggle('hidden', !show)
  if (show) {
    if (!out.childElementCount) {
      print(`<span class="ok">lowkey shell</span> — type <span class="vio">help</span> to look around`)
    }
    setTimeout(() => input.focus(), 50)
  }
}

document.getElementById('term-btn').addEventListener('click', () => toggleTerm(true))
term.addEventListener('click', (e) => e.target === term && toggleTerm(false))
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    run(input.value)
    input.value = ''
  }
  if (e.key === 'Escape') toggleTerm(false)
})
addEventListener('keydown', (e) => {
  if ((e.key === '~' || e.key === '`') && !e.target.closest('input,textarea')) {
    e.preventDefault()
    toggleTerm(term.classList.contains('hidden'))
  }
  if (e.key === 'Escape') toggleTerm(false)
})
