"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const TabsContext = React.createContext({
  value: "",
  onValueChange: () => {},
  baseId: "tabs",
})

function Tabs({
  className,
  defaultValue = "",
  value: controlledValue,
  onValueChange,
  id,
  children,
  ...props
}) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : uncontrolledValue

  const handleValueChange = React.useCallback(
    (nextValue) => {
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue)
    },
    [isControlled, onValueChange]
  )

  const baseId = id || "tabs"

  return (
    <TabsContext.Provider value={{ value, onValueChange: handleValueChange, baseId }}>
      <div
        data-slot="tabs"
        className={cn("flex flex-col gap-2", className)}
        {...props}
      >
        {children}
      </div>
    </TabsContext.Provider>
  )
}

function TabsList({ className, children, ...props }) {
  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      data-slot="tabs-list"
      className={cn(
        "sku-tabs-list inline-flex rounded-[14px] p-1.5 h-auto text-primary-text",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

function TabsTrigger({ className, value, children, disabled, onClick, ...props }) {
  const ctx = React.useContext(TabsContext)
  const isActive = ctx.value === value
  const triggerId = `${ctx.baseId}-trigger-${value}`
  const contentId = `${ctx.baseId}-content-${value}`

  return (
    <button
      type="button"
      role="tab"
      id={triggerId}
      aria-selected={isActive}
      aria-controls={contentId}
      data-state={isActive ? "active" : "inactive"}
      data-slot="tabs-trigger"
      disabled={disabled}
      tabIndex={isActive ? 0 : -1}
      onClick={(e) => {
        ctx.onValueChange(value)
        onClick?.(e)
      }}
      className={cn(
        "sku-tab-trigger inline-flex items-center w-full justify-center whitespace-nowrap text-primary-text rounded-xl p-3 text-base font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-white data-[state=active]:font-bold sku-emboss",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function TabsContent({ className, value, children, ...props }) {
  const ctx = React.useContext(TabsContext)
  const isActive = ctx.value === value
  const triggerId = `${ctx.baseId}-trigger-${value}`
  const contentId = `${ctx.baseId}-content-${value}`

  if (!isActive) return null

  return (
    <div
      role="tabpanel"
      id={contentId}
      aria-labelledby={triggerId}
      data-state="active"
      data-slot="tabs-content"
      tabIndex={0}
      className={cn(
        "min-h-[480px] ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
