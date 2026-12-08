// Which scene a spinner word or tool acts out. The stage itself is drawn from clawd-400.

export const FRAME_MS = 140
export const H = 5
export type Mode = 'requesting' | 'responding' | 'thinking' | 'tool-input' | 'tool-use'

// Spinner word -> scene, by stem; the first match wins
const VERBS: [RegExp, string][] = [
  [/moonwalk/, 'moonwalk'],
  [/sixseven|seesaw|teeter|weigh/, 'sixseven'],
  [/shift|beam|dodg|sidestep|evad|evasi|flit/, 'shift'],
  [/campfir|bonfir|kindl|smolder|smoulder|stok|crackl|flicker|glow|fire/, 'campfire'],
  [/skat|glid|slid|skid|coast/, 'skate'],
  [/kick|dribbl|scor|punt|volley|soccer|footbal/, 'kick'],
  [/levitat|hyperspac/, 'levitate'],
  [/thunder/, 'thunder'],
  [/honk|boop|hullaballoo|shenanigan|tomfool|razzle/, 'honk'],
  [/juggl/, 'juggle'],
  [/sketch|doodl|draw/, 'sketch'],
  [/deciph|elucidat|philosoph|pontificat|deliberat|determin|reason|theoriz|theoris|hypothes|deduc|formulat|scribbl|jott|lectur|teach|explain/, 'chalk'],
  [/bak|proof|leaven|knead|frost|roast/, 'bake'],
  [/brew|percolat|ferment|steep/, 'brew'],
  [/cook|simmer|stew|saut|marinat|flamb|julienn|season|garnish|zest|blanch|carameli|drizzl|whisk|concoct|infus|temper|boil|fry/, 'cook'],
  [/herd|wrangl|muster/, 'herd'],
  [/scamper|scurr|skedaddl|gallop|hustl|catapult|swoop|pounc|zoom|dash/, 'run'],
  [/mosey|schlep|putter|wander|meander|perambul|gallivant|stroll|waddl|lollygag|dilly|zigzag|scuttl/, 'walk'],
  [/spin|churn|whirr|swirl|whirlpool|twist|reticulat|orbit|cascad|topsy|wibbl|combobul|coalesc|smoosh/, 'spin'],
  [/conjur|manifest|transmut|transfigur|enchant|prestidig|metamorph|quantum|warp|sublimat|ioniz|crystalli|channel|alchem/, 'magic'],
  [/hatch|incubat|nest|roost/, 'hatch'],
  [/germinat|sprout|pollinat|photosynth|cultivat|propagat|unfurl|symbiot|bloom|nucleat/, 'grow'],
  [/disco|funk|boogi|groov|fiesta|shindig|soiree/, 'disco'],
  [/vib|jitterbug|shimm|sock|bebop|frolic|choreograph|harmoni|orchestrat|compos|improvis|jam/, 'dance'],
  [/calculat|comput|crunch|process|infer|synthesi|analy|hash|gitif|quantif/, 'compute'],
  [/forg|craft|build|construct|tinker|form|creat|generat|actualiz|accomplish|action|effect|embellish|bootstrap|doing|work/, 'forge'],
  [/mist|nebuli|evaporat|billow|gust|precipitat|cloud/, 'weather'],
  [/burrow|spelunk|slither|dig/, 'dig'],
  [/flow|ebb|osmos|undulat|wav/, 'flow'],
  [/ponder|mus|mull|ruminat|cogitat|cerebrat|consider|contemplat|think|puzzl|envision|imagin|ideat|perus|bloviat|befuddl|flummox|noodl|claud/, 'think'],
]

/** Which scene a spinner word acts out; an unknown word falls back to what the turn is doing. */
export const sceneFor = (word: string, mode: Mode) => {
  const w = word.toLowerCase().replace(/[^a-z]/g, '')
  const hit = VERBS.find(([re]) => re.test(w))
  if (hit) return hit[1]
  return mode === 'tool-use' || mode === 'tool-input' ? 'type' : mode === 'responding' ? 'talk' : mode === 'thinking' ? 'think' : 'idle'
}

// A running tool's scene, by tool name; any other tool hammers away.
const TOOL_SCENES: [RegExp, string][] = [
  [/^(Bash|PowerShell|Monitor)$/, 'type'],
  [/^(Read|Grep|Glob|LS)$/, 'think'],
  [/^(Edit|Write|MultiEdit|NotebookEdit)$/, 'sketch'],
  [/^(Agent|Task|SendMessage)$/, 'herd'],
  [/^Web/, 'weather'],
  [/^(TodoWrite|Skill|ToolSearch)$/, 'juggle'],
  [/^mcp__/, 'magic'],
]
export const sceneForTool = (tool: string) => TOOL_SCENES.find(([re]) => re.test(tool))?.[1] ?? 'forge'
