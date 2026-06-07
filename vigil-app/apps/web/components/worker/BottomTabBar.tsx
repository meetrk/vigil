'use client'

import { Icon } from './icons'

type Tab = 'scout' | 'tasks'

interface BottomTabBarProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

export function BottomTabBar({ activeTab, onTabChange }: BottomTabBarProps) {
  return (
    <div className="tabbar">
      <button
        className={`tab${activeTab === 'scout' ? ' active' : ''}`}
        onClick={() => onTabChange('scout')}
      >
        <span className="tabicon">
          <Icon name="leaf" size={20} />
        </span>
        Scout
      </button>
      <button
        className={`tab${activeTab === 'tasks' ? ' active' : ''}`}
        onClick={() => onTabChange('tasks')}
      >
        <span className="tabicon">
          <Icon name="checkCircle" size={20} />
        </span>
        Tasks
      </button>
    </div>
  )
}
