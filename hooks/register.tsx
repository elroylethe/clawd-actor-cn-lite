import { atom, read, update } from 'claude-code'
import type { EngineInterface as Engine, Register } from 'claude-code'

import { bubbleText, clean, holdFrames, parseClawd, persona, HELP } from './chat'
import { FRAME_MS, H, sceneFor, sceneForTool, type Mode } from './scenes'
import { PART1 } from './clawd400-data-1'
import { PART2 } from './clawd400-data-2'
import { PART3 } from './clawd400-data-3'
import { PART4 } from './clawd400-data-4'

// ---- clawd-400 素材数据（CC BY 4.0，来源 https://github.com/khiqwq/clawd-400）----
type PixFrame = { ms: number; rows: string[] }
type PixAnim = { palette: Record<string, string>; frames: PixFrame[]; total: number }
const ANIMS: Record<number, PixAnim> = { ...PART1, ...PART2, ...PART3, ...PART4 }

const MAX_STAGE = 60 // widest the stage asks for
const POS_KEY = 'view.position'
const SIZE_KEY = 'view.size'
const frame = atom({ plugin: 'clawd-actor-cn-lite', key: 'frame' } as const, 0)
const show = atom({ plugin: 'clawd-actor-cn-lite', key: 'show' } as const, { isTurnRunning: false })

let word = 'Thinking'
let mode: Mode = 'thinking'
let isTurnRunning = false
let reaction: { anim?: number; say?: string; left: number; from: number } | undefined
let asked = 0 // /clawd commands so far: a reply to any but the latest is dropped
let clawdPos: 'left' | 'right' | 'hidden' = 'left' // /clawd left | right | hide
let clawdSize: 40 | 60 | 80 = 60 // /clawd size small | medium | large
let idleSinceFrame = 0 // the frame the last turn ended on; 0 while a turn runs or before the first
const running: { id: string; tool: string }[] = [] // tools in flight, newest last

const REACT_FRAMES = Math.round(6000 / FRAME_MS) // how long a /clawd action plays
const WAIT_FRAMES = Math.round(15_000 / FRAME_MS) // the most Clawd ponders before a reply

type Config = { animate: boolean }
const readConfig = (options: Readonly<Record<string, unknown>> = {}): Config => ({
  animate: options.animate !== false && options.animate !== 'false',
})
let config = readConfig()

const keep = ($: Engine) => update($, show, () => ({ isTurnRunning }))

// ---- 场景 -> 动画编号池（同一场景随机选一个并保持）----
const SCENE_ANIMS: Record<string, number[]> = {
  think: [190, 19], cook: [1, 2, 3, 4, 5], bake: [133, 129], brew: [118, 126, 131],
  walk: [26], run: [270, 258, 291], moonwalk: [9, 10, 11, 12], herd: [168, 307],
  spin: [267, 393], magic: [293, 294, 321, 322], levitate: [301], hatch: [184],
  grow: [140], forge: [173, 187], compute: [198, 208], dance: [56, 266],
  disco: [41, 42, 159], juggle: [271], honk: [320, 325], sketch: [210],
  chalk: [346, 183], weather: [391], thunder: [187, 381], dig: [348],
  kick: [43, 44, 233, 234], skate: [273, 394, 395], campfire: [185], shift: [29, 30],
  sixseven: [58], flow: [49], type: [175], talk: [19, 318],
}

const TOOL_ANIMS: Record<string, number[]> = {
  type: [175],
  think: [192],
  sketch: [18, 204],
  herd: [77, 304, 339],
  weather: [220, 207],
  juggle: [191],
  magic: [209],
  forge: [186],
}

const WORD_ANIMS: Record<string, number> = {
  architecting: 182, boondoggling: 199, bunning: 150, fiddlefaddling: 99,
  finagling: 229, flibbertigibbeting: 311, fluttering: 376, gesticulating: 314,
  newspapering: 218, razzmatazzing: 112, unravelling: 37,
}

const CN_WORD: Record<string, string> = {
  'Claude 思考中': 'Clauding',
  '大脑飞速运算': 'Whirring',
  '思路正在展开': 'Unfurling',
  '正在全力思考': 'Cerebrating',
  '正在具体化': 'Manifesting',
  '正在创作': 'Creating',
  '正在判定': 'Determining',
  '正在厘清思路': 'Elucidating',
  '正在反复修补': 'Tinkering',
  '正在反复咀嚼': 'Ruminating',
  '正在反复思索': 'Mulling',
  '正在反复琢磨': 'Noodling',
  '正在同步灵感': 'Vibing',
  '正在啃数据': 'Crunching',
  '正在处理': 'Processing',
  '正在处理逻辑': 'Wrangling',
  '正在孵化': 'Hatching',
  '正在孵化方案': 'Incubating',
  '正在实现想法': 'Actualizing',
  '正在寻找对策': 'Finagling',
  '正在工作': 'Working',
  '正在形塑结果': 'Forming',
  '正在思忖': 'Pondering',
  '正在思辨': 'Philosophising',
  '正在悠闲思考': 'Moseying',
  '正在慢炖': 'Simmering',
  '正在执行操作': 'Actioning',
  '正在揭开逻辑': 'Unravelling',
  '正在搅乱思路': 'Discombobulating',
  '正在整合信息': 'Smooshing',
  '正在整理思路': 'Herding',
  '正在施展魔法': 'Enchanting',
  '正在旋转': 'Spinning',
  '正在权衡': 'Considering',
  '正在构建逻辑': 'Pontificating',
  '正在构思': 'Ideating',
  '正在构想': 'Envisioning',
  '正在梳理逻辑': 'Combobulating',
  '正在欢快跳跃': 'Frolicking',
  '正在沉思': 'Musing',
  '正在深入探寻': 'Spelunking',
  '正在深思': 'Contemplating',
  '正在深思熟虑': 'Deliberating',
  '正在渗透': 'Percolating',
  '正在漫游探索': 'Meandering',
  '正在灵活调整': 'Shimmying',
  '正在烘焙': 'Baking',
  '正在烹调': 'Cooking',
  '正在生成': 'Generating',
  '正在生成代码': 'Forging',
  '正在研读': 'Perusing',
  '正在破译逻辑': 'Deciphering',
  '正在筹备': 'Brewing',
  '正在精雕细琢': 'Crafting',
  '正在纠结逻辑': 'Wibbling',
  '正在细致打理': 'Puttering',
  '正在综合汇整': 'Synthesizing',
  '正在网格化': 'Reticulating',
  '正在联想': 'Imagining',
  '正在聚合信息': 'Coalescing',
  '正在腌制入味': 'Marinating',
  '正在苦思冥想': 'Stewing',
  '正在萌芽': 'Germinating',
  '正在落实': 'Effecting',
  '正在解开谜团': 'Puzzling',
  '正在计算': 'Computing',
  '正在调动知识': 'Channeling',
  '正在费力搬运': 'Schlepping',
  '正在转换逻辑': 'Transmuting',
  '正在轻触': 'Booping',
  '正在达成任务': 'Accomplishing',
  '正在逻辑推理': 'Inferring',
  '正在逻辑漫游': 'Wandering',
  '正在集结': 'Mustering',
  '正在飞速运算': 'Flibbertigibbeting',
  '正在高速运算': 'Churning',
  '正在鸣笛': 'Honking',
  '深度思考': 'Thinking',
  '深度思考中…': 'Thinking',
}

const cnWord = (w: string): string | undefined => {
  const t = w.trim().replace(/[…\.]+$/, '')
  if (CN_WORD[t]) return CN_WORD[t]
  for (const [cn, en] of Object.entries(CN_WORD)) {
    if (t.includes(cn) || cn.includes(t)) return en
  }
  return undefined
}

const REACT_ANIMS: Record<string, number[]> = {
  pet: [69, 70, 113], feed: [114, 117, 119, 122], ponder: [19, 190], say: [31, 34], wave: [76],
}

const IDLE_STILL_ANIM = 40 // turn_around 第一帧（静止）
const DROWSY_ANIM = 109
const ASLEEP_ANIM = 147

/** 按具体词再分的加载词组：同一场景内进一步细分动画 */
const WORD_GROUP_ANIMS: [RegExp, number[]][] = [
  [/boop/, [325]], // Booping：轻戳
  [/honk|hullaballoo|shenanigan|tomfool|razzle/, [320]], // Honking 等：按喇叭
  [/scor|goal|punt/, [233, 234]], // Scoring 等：射门得分
  [/kick|dribbl|volley|soccer|footbal/, [43, 44]], // Kicking 等：踢
]

const pickFrom = (pool: number[]): number | undefined =>
  pool.length ? pool[Math.floor(Math.random() * pool.length)] : undefined

let stageKey = ''
let stageAnim = 0
const pickStage = (key: string, pool: number[]) => {
  if (key !== stageKey || !pool.includes(stageAnim)) {
    stageKey = key
    stageAnim = pickFrom(pool) ?? 0
  }
  return stageAnim
}
const animForNow = (word: string, mode: Mode, tool?: string) => {
  if (tool) {
    const sc = sceneForTool(tool)
    return pickStage('t:' + sc, TOOL_ANIMS[sc] ?? TOOL_ANIMS.forge!)
  }
  // 汉化包会把 spinner 词显示成中文：先译回英文再匹配
  const src = /[a-zA-Z]/.test(word) ? word : cnWord(word) ?? word
  const lower = src.toLowerCase()
  // 备注里细分的词（如 Honking vs Booping）优先于整个场景的池
  const group = WORD_GROUP_ANIMS.find(([re]) => re.test(lower))
  if (group) return pickStage('g:' + group[0].source, group[1])
  const key = lower.replace(/[^a-z]/g, '')
  if (WORD_ANIMS[key]) return pickStage('w:' + key, [WORD_ANIMS[key]])
  const sc = sceneFor(src, mode)
  if (sc === 'idle') return IDLE_STILL_ANIM
  return pickStage('m:' + sc, SCENE_ANIMS[sc] ?? SCENE_ANIMS.think!)
}

/** 每个动画最底部的可见像素行（"地面线"），缓存起来 */
const groundCache = new WeakMap<object, number>()
const groundOf = (a: (typeof ANIMS)[number]) => {
  let g = groundCache.get(a)
  if (g === undefined) {
    g = 0
    for (const f of a.frames) {
      for (let y = 0; y < 40; y++) {
        const row = f.rows[y]
        if (row && /[^. ]/.test(row)) g = Math.max(g, y)
      }
    }
    groundCache.set(a, g)
  }
  return g
}

/** 一帧 40x40 像素画转 SVG（同一颜色的像素合并成一条 path，底部裁剪到地面线）
 *  只输出调色板数量个 <path>，比逐行 <rect> 轻一个数量级，绘制器不会因排队超时。 */
const frameSvg = (a: (typeof ANIMS)[number], frame: { rows: string[] }, size = 60) => {
  const h = groundOf(a) + 1
  const paths = new Map<string, string>()
  for (let y = 0; y < h; y++) {
    const row = frame.rows[y] ?? ''
    let x = 0
    while (x < 40) {
      const ch = row[x]
      const fill = ch && ch !== '.' && ch !== ' ' ? a.palette[ch] : undefined
      if (!fill) {
        x++
        continue
      }
      let x2 = x + 1
      while (x2 < 40 && row[x2] === ch) x2++
      const w = x2 - x
      paths.set(fill, (paths.get(fill) ?? '') + `M${x} ${y}h${w}v1h-${w}z`)
      x = x2
    }
  }
  const body = [...paths].map(([fill, d]) => `<path d="${d}" fill="${fill}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${Math.round((size * h) / 40)}" viewBox="0 0 40 ${h}" shape-rendering="crispEdges">${body}</svg>`
}
const hasPixels = (f: { rows: string[] }) => f.rows.some(r => /[^. ]/.test(r))
const pixelSvg = (n: number, t: number, size = 60) => {
  const a = ANIMS[n]
  if (!a || !a.frames.length) return ''
  const now = ((t * FRAME_MS) % a.total + a.total) % a.total
  let acc = 0
  let idx = a.frames.length - 1
  for (let i = 0; i < a.frames.length; i++) {
    const f = a.frames[i]!
    if (now < acc + f.ms) {
      idx = i
      break
    }
    acc += f.ms
  }
  // 全透明帧（如 #29 的闪帧）沿用前一帧，避免舞台突然空白
  while (idx > 0 && !hasPixels(a.frames[idx]!)) idx--
  if (!hasPixels(a.frames[idx]!)) {
    const next = a.frames.findIndex(hasPixels)
    if (next >= 0) idx = next
  }
  return frameSvg(a, a.frames[idx]!, size)
}
const pixelSvgStill = (n: number, size = 60) => {
  const a = ANIMS[n]
  if (!a || !a.frames.length) return ''
  let idx = 0
  while (idx < a.frames.length - 1 && !hasPixels(a.frames[idx]!)) idx++
  return frameSvg(a, a.frames[idx]!, size)
}

const tick = ($: Engine) => update($, frame, f => f + 1)

/** The scene the idle stage plays: still, then a yawn at 3 minutes, asleep at 10. */
const idleScene = (sinceFrame: number, t: number) => {
  const ms = Math.max(0, t - sinceFrame) * FRAME_MS
  return ms >= 600_000 ? 'asleep' : ms >= 180_000 ? 'drowsy' : 'idle'
}

/** Plays `scene` (or an animation id) over the show for `frames` frames, Clawd saying `say`. */
const react = async ($: Engine, scene: string | number | undefined, say?: string, frames = REACT_FRAMES) => {
  const anim =
    typeof scene === 'number'
      ? scene
      : scene
        ? pickFrom(REACT_ANIMS[scene] ?? SCENE_ANIMS[scene] ?? [])
        : undefined
  reaction = { anim, say, left: frames, from: (await read($, frame)) + 1 }
  return tick($)
}

/** What Claude is up to, for Clawd's system prompt. */
const status = () => {
  if (!isTurnRunning) return 'Claude is idle, waiting for the user.'
  const tool = running[running.length - 1]?.tool
  return `Claude is working (the spinner says "${word}"${tool ? `, the ${tool} tool is running` : ''}).`
}

/** Asks the model for Clawd's answer and puts it in the bubble; Claude's own conversation never sees either side. */
const reply = async ($: Engine, text: string, now: string, id: number) => {
  let say = 'Hmm, my words got lost on the way. Try again?'
  try {
    const r = await $.model.complete({ model: 'haiku', system: persona(now), prompt: text, maxTokens: 150, timeoutMs: 15_000 })
    if (r.isAnswered && clean(r.text)) say = clean(r.text)
  } catch {
    // the engine would not send it (a blocked model, say): Clawd still answers, with the line above
  }
  if (id === asked) await react($, 'say', say, holdFrames(say)) // else a newer /clawd took the stage meanwhile
}

export const register: Register = (on, options) => {
  config = readConfig(options)

  on('session.start', async ($, e, next) => {
    const r = await next(e)
    const saved = await read($, show)
    isTurnRunning = saved.isTurnRunning
    // the /clawd view switches survive sessions
    const savedPos = await $.store.get(POS_KEY)
    if (savedPos === 'left' || savedPos === 'right' || savedPos === 'hidden') clawdPos = savedPos
    const savedSize = Number(await $.store.get(SIZE_KEY))
    if (savedSize === 40 || savedSize === 60 || savedSize === 80) clawdSize = savedSize as 40 | 60 | 80
    // 空闲计时从这次启动开始：否则帧数恢复后可能一上来就睡着
    if (!isTurnRunning) idleSinceFrame = await read($, frame)
    $.clock.every(FRAME_MS, () => {
      const isReacting = reaction !== undefined
      if (reaction && --reaction.left <= 0) {
        reaction = undefined
        // 反应结束后重新开始空闲计时（否则会沿用很久以前的起点，立刻睡着）
        if (!isTurnRunning) void read($, frame).then(f => { idleSinceFrame = f })
      }
      // redraws through turns, reactions and idle animation
      return isTurnRunning || isReacting || config.animate ? tick($) : undefined
    })
    await $.command.register({ name: 'clawd', description: 'Pet, feed or wave at Clawd, or say something to it', argumentHint: '[pet|feed|wave|left|right|hide|size small|medium|large|message]', immediate: true })
    return r
  })

  on('command.run', { command: 'clawd' }, async ($, e) => {
    const id = ++asked
    const ask = parseClawd(e.args)
    if ('help' in ask) await react($, 'wave', HELP)
    else if ('view' in ask) {
      clawdPos = ask.view
      await $.store.set(POS_KEY, clawdPos)
      if (clawdPos === 'hidden') $.ui.toast('Clawd 已隐去（/clawd left 恢复）')
      else await react($, 'wave', clawdPos === 'left' ? 'Clawd 移到左上角' : 'Clawd 移到右上角')
    } else if ('size' in ask) {
      clawdSize = ask.size
      await $.store.set(SIZE_KEY, clawdSize)
      await react($, 'wave', `Clawd 大小：${clawdSize === 40 ? '小' : clawdSize === 60 ? '中' : '大'}（${clawdSize}×${clawdSize}）`)
    } else if ('action' in ask) await react($, ask.action)
    else {
      await react($, 'ponder', '· · ·', WAIT_FRAMES)
      const now = status()
      $.clock.after(1, () => reply($, ask.chat, now, id)) // on a timer: the prompt never waits on the model
    }
    return {}
  })

  on('turn.start', async ($, e, next) => {
    isTurnRunning = true
    idleSinceFrame = 0
    running.length = 0
    await keep($)
    return next(e)
  })

  // While a tool runs Clawd acts it out; back to the spinner word once it returns
  on('tool.call', async ($, e, next) => {
    running.push({ id: e.tool_use_id, tool: e.tool })
    try {
      return await next(e)
    } finally {
      const i = running.findIndex(r => r.id === e.tool_use_id)
      if (i >= 0) running.splice(i, 1)
    }
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId) return next(e) // a subagent's turn: the main turn runs on
    isTurnRunning = false
    idleSinceFrame = await read($, frame)
    await keep($)
    return next(e)
  })

  // Observe only: remember what the spinner says, let the engine draw it as usual
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    word = e.props.word ?? e.props.message
    mode = e.props.mode
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const t = await read($, frame)
    const busyBlink = e.props.isWorking && !isTurnRunning && !reaction // a command's blink, not a turn: stay out of the way
    const idling = !isTurnRunning && !e.props.isWorking && !reaction
    if (idling && idleSinceFrame === 0) idleSinceFrame = t // 兜底：第一次空闲以当前帧为起点
    if (clawdPos === 'hidden') return next(e)
    if (e.props.hasSurvey || (!config.animate && !reaction) || busyBlink || e.props.maxRows < H) return next(e)

    const width = Math.min(e.props.bodyColumns, MAX_STAGE)
    const room = Math.min(3, e.props.maxRows - H - 2) // rows the bubble may take, if any
    const below = await next(e)
    const ui = $.ui.resolve(e)
    const { Box, Text } = ui
    const StageSvg: any = e.surface === 'terminal' ? null : (ui as any).Svg
    if (!StageSvg) return below // terminal: no stage (the old character animation was removed)

    const at = reaction ? Math.max(0, t - reaction.from) : t
    const idleStage = idling ? idleScene(idleSinceFrame, t) : undefined
    const anim =
      reaction?.anim ??
      (idleStage === 'asleep'
        ? ASLEEP_ANIM
        : idleStage === 'drowsy'
          ? DROWSY_ANIM
          : idleStage === 'idle'
            ? IDLE_STILL_ANIM
            : animForNow(word, mode, running[running.length - 1]?.tool))
    return (
      <Box flexDirection="column" alignItems={clawdPos === 'right' ? 'flex-end' : 'flex-start'}>
        {/* VSCode/桌面：气泡用组件边框，宽度随文字自适应 */}
        {reaction?.say && room > 0 ? (
          <Box flexDirection="column" borderStyle="round" borderColor="white" paddingX={1}>
            {bubbleText(reaction.say, width, room).map((line, i) => (
              <Text key={String(i)} color="white">{line}</Text>
            ))}
          </Box>
        ) : null}
        <StageSvg
          source={idleStage === 'idle' || anim === IDLE_STILL_ANIM ? pixelSvgStill(IDLE_STILL_ANIM, clawdSize) : pixelSvg(anim, at, clawdSize)}
          width={clawdSize}
          height={(() => {
            const a = ANIMS[anim]
            return a ? Math.round((clawdSize * (groundOf(a) + 1)) / 40) : clawdSize
          })()}
          alt=" "
        />
        {below}
      </Box>
    )
  })
}
