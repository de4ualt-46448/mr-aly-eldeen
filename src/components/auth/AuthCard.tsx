import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"

const AuthCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-2xl border border-border bg-surface text-text shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)]",
      className
    )}
    {...props}
  >
    {children}
  </div>
))
AuthCard.displayName = "AuthCard"

const AuthCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col items-center text-center space-y-2 pb-8", className)} {...props} />
))
AuthCardHeader.displayName = "AuthCardHeader"

const AuthCardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn("text-2xl font-bold tracking-tight text-text", className)} {...props} />
))
AuthCardTitle.displayName = "AuthCardTitle"

const AuthCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm text-muted leading-relaxed max-w-md", className)} {...props} />
))
AuthCardDescription.displayName = "AuthCardDescription"

const AuthCardBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-8 pt-0 pb-8", className)} {...props} />
))
AuthCardBody.displayName = "AuthCardBody"

const AuthCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col items-center justify-center gap-4 pt-6 pb-8 border-t border-border/50", className)}
    {...props}
  >
    {children}
  </div>
))
AuthCardFooter.displayName = "AuthCardFooter"

const BrandLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement>
>(({ className, children, ...props }, ref) => (
  <a
    ref={ref}
    className={cn(
      "flex items-center gap-2 text-text font-bold text-lg tracking-tight",
      className
    )}
    {...props}
  >
    <span className="text-primary font-black">M</span>
    <span className="font-semibold">Mr. Aly Eldeen</span>
  </a>
))
BrandLink.displayName = "BrandLink"

const CloseButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      "absolute right-4 top-4 rounded-lg p-2 text-muted hover:text-text hover:bg-surface/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      className
    )}
    aria-label="Close"
    {...props}
  >
    <X className="h-5 w-5" />
  </button>
))
CloseButton.displayName = "CloseButton"

// Motion variants shared across auth modes
export const authVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", damping: 22, stiffness: 300 },
  },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
}

export const listItemVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, type: "spring", damping: 20, stiffness: 300 },
  }),
}

export {
  AuthCard,
  AuthCardHeader,
  AuthCardTitle,
  AuthCardDescription,
  AuthCardBody,
  AuthCardFooter,
  BrandLink,
  CloseButton,
  AnimatePresence,
  motion,
}
