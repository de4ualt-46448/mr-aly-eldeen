import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToastVariant = "default" | "destructive"

export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 1_000_000

type ToastState = {
  toasts: Toast[]
}

let count = 0
function genId() {
  count = (count + 1) % 1_000_000
  return count.toString()
}

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

type Action =
  | { type: typeof actionTypes.ADD_TOAST; toast: Toast }
  | { type: typeof actionTypes.UPDATE_TOAST; toast: Partial<Toast> & { id: string } }
  | { type: typeof actionTypes.DISMISS_TOAST; toastId?: string }
  | { type: typeof actionTypes.REMOVE_TOAST; toastId?: string }

interface State {
  toasts: Toast[]
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case actionTypes.ADD_TOAST:
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }
    case actionTypes.UPDATE_TOAST:
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      }
    case actionTypes.DISMISS_TOAST: {
      const { toastId } = action
      if (toastId === undefined) {
        return { ...state, toasts: state.toasts.map((t) => ({ ...t, open: false })) }
      }
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId ? { ...t, open: false } : t
        ),
      }
    }
    case actionTypes.REMOVE_TOAST:
      if (action.toastId === undefined) {
        return { ...state, toasts: [] }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
    default:
      return state
  }
}

function toast({...props}: Omit<Toast, "id">) {
  const id = genId()
  const update = (props: Partial<Toast> & { id: string }) =>
    dispatch({ type: actionTypes.UPDATE_TOAST, toast: { ...props, id } })
  const dismiss = () => dispatch({ type: actionTypes.DISMISS_TOAST, toastId: id })

  dispatch({
    type: actionTypes.ADD_TOAST,
    toast: {
      id,
      duration: 5000,
      ...props,
    },
  })

  return {
    id,
    dismiss,
    update,
  }
}

function useToast() {
  const [state, dispatch] = React.useReducer(reducer, { toasts: [] })

  const toast = (...args: [{}] | [Omit<Toast, "id">]) => {
    if (args.length === 0) {
      return
    }
    const options = args[0] as Omit<Toast, "id">
    return toast(options)
  }

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) =>
      dispatch({ type: actionTypes.DISMISS_TOAST, toastId }),
  }
}

export { useToast, toast }

type ToastProps = {
  toast: Toast
}

const DEFAULT_TOAST_DURATION = 5000

const TOAST_ACTIONS = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
}

let listener: ((state: State) => void) | null = null

function dispatch(action: Action) {
  const newState = reducer(store, action)
  store = newState
  listener?.(newState)
}

let store: State = { toasts: [] }

function ToastProvider({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const [state, setState] = React.useState<State>(store)

  React.useEffect(() => {
    listener = setState
    return () => {
      listener = null
    }
  }, [])

  return (
    <div className={cn("fixed top-0 right-0 z-[100] p-4 flex flex-col gap-4 pointer-events-none", className)}>
      {state.toasts.map((t) => {
        const key = t.id
        return (
          <Toast key={key} toast={t} />
        )
      })}
    </div>
  )
}

type ToastViewProps = {
  toast: Toast
}

function ToastView({ toast }: ToastViewProps) {
  return (
    <div
      className={cn(
        "flex items-center w-full max-w-xs rounded-lg border border-border bg-surface p-4 shadow-lg pointer-events-auto data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=closed]:sm:slide-out-to-bottom-full data-[state=open]:sm:slide-in-from-left-full",
        toast.variant === "destructive" && "border-destructive/50 bg-destructive text-destructive-foreground"
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-3">
          {toast.title && (
            <h3 className="text-sm font-semibold">{toast.title}</h3>
          )}
          {toast.description && (
            <p className="text-sm text-muted line-clamp-2">{toast.description}</p>
          )}
        </div>
        <button
          onClick={() => dismiss(toast.id)}
          className="rounded-lg p-1 text-muted hover:bg-surface/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

const Toast = ToastView
const dismiss = (id: string) => dispatch({ type: TOAST_ACTIONS.DISMISS_TOAST, toastId: id })

export { ToastProvider, Toast }
export type { Toast, ToastVariant }
