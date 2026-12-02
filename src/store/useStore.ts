type Listener = () => void

class Store<S> {
  private state: S
  private listeners = new Set<Listener>()

  constructor(initial: S) {
    this.state = initial
  }

  get() {
    return this.state
  }

  set(partial: Partial<S> | ((prev: S) => Partial<S>)) {
    const patch =
      typeof partial === "function" ? partial(this.state) : partial
    this.state = { ...this.state, ...patch }
    this.listeners.forEach((fn) => fn())
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
}

export interface AppState {
  sidebarOpen: boolean
  theme: "dark"
}

export const appStore = new Store<AppState>({
  sidebarOpen: false,
  theme: "dark",
})

export function useStore() {
  return appStore
}
