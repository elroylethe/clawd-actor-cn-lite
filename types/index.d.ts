export type Frame = number
export type Show = { isTurnRunning: boolean }

declare module 'claude-code' {
  interface PluginState {
    'clawd-actor-cn-lite': { frame: Frame; show: Show }
  }
}
