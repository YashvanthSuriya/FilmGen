'use client'
import { useState, ReactNode } from 'react'

interface TabsProps {
  defaultValue: string
  children: ReactNode
}

interface TabProps {
  value: string
  label: string
  children: ReactNode
}

export function Tabs({ defaultValue, children }: TabsProps) {
  const [active, setActive] = useState(defaultValue)

  // filter out only Tab children
  const tabs = (Array.isArray(children) ? children : [children]).filter(
    (child: any) => child.type && child.type.displayName === 'Tab'
  )

  return (
    <div>
      {/* Tab Buttons */}
      <div className="flex gap-2 border-b border-white/10 mb-4">
        {tabs.map((tab: any) => (
          <button
            key={tab.props.value}
            onClick={() => setActive(tab.props.value)}
            className={`px-3 py-1.5 rounded-t-md transition-colors ${
              active === tab.props.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            {tab.props.label}
          </button>
        ))}
      </div>

      {/* Active Tab Content */}
      <div>
        {tabs.map((tab: any) =>
          tab.props.value === active ? (
            <div key={tab.props.value}>{tab.props.children}</div>
          ) : null
        )}
      </div>
    </div>
  )
}

export function Tab({ children }: TabProps) {
  return <>{children}</>
}
Tab.displayName = 'Tab'
