// components/Column.tsx
'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import TaskCard from './TaskCard'
import { Task, TaskStatus, useKanbanStore } from '@/lib/store'
import { useState } from 'react'

interface ColumnProps {
  status: TaskStatus
  title: string
  description: string
  color: string
  icon: React.ReactNode
  onAddTask: (status: TaskStatus) => void
  onEditTask: (task: Task) => void
}

export default function Column({ 
  status, 
  title, 
  description, 
  color, 
  icon,
  onAddTask,
  onEditTask 
}: ColumnProps) {
  const { tasks, deleteTask, getTasksByStatus } = useKanbanStore()
  const columnTasks = getTasksByStatus(status)
  
  const { isOver, setNodeRef } = useDroppable({
    id: status,
    data: {
      type: 'column',
      status,
    },
  })

  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Column Header */}
      <div className={`
        rounded-t-2xl p-4 transition-all duration-300
        ${isOver ? 'scale-105' : ''}
      `} style={{
        background: `linear-gradient(135deg, ${color}15, ${color}08)`,
        border: isOver ? `2px solid ${color}40` : '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3">
            <div 
              className="p-2 rounded-lg"
              style={{ backgroundColor: `${color}20` }}
            >
              {icon}
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 text-lg">{title}</h2>
              <p className="text-sm text-gray-500">{description}</p>
            </div>
          </div>
          
          {/* Task Count Badge */}
          <motion.div
            animate={{ scale: isHovered ? 1.1 : 1 }}
            className="flex items-center space-x-2"
          >
            <span 
              className="px-2 py-1 rounded-full text-xs font-medium text-white"
              style={{ backgroundColor: color }}
            >
              {columnTasks.length}
            </span>
          </motion.div>
        </div>
      </div>

      {/* Column Body */}
      <div 
        ref={setNodeRef}
        className={`
          flex-1 rounded-b-2xl p-4 transition-all duration-300
          scroll-shadow overflow-y-auto max-h-[70vh]
          ${isOver ? 'ring-2 ring-inset' : ''}
        `}
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.8) 0%, rgba(249,250,251,0.9) 100%)',
          border: isOver ? `2px solid ${color}40` : '1px solid rgba(255, 255, 255, 0.1)',
          borderTop: 'none',
          ringColor: isOver ? color : 'transparent'
        }}
      >
        {/* Add Task Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onAddTask(status)}
          className={`
            w-full p-3 rounded-xl border-2 border-dashed transition-all duration-200
            flex items-center justify-center space-x-2 mb-4 group
            ${isHovered ? 'border-gray-300 bg-white shadow-sm' : 'border-gray-200'}
            hover:border-solid hover:shadow-md
          `}
          style={{ 
            borderColor: isHovered ? `${color}40` : undefined,
            color: color 
          }}
        >
          <Plus className="h-4 w-4" />
          <span className="text-sm font-medium">Add Task</span>
        </motion.button>

        {/* Tasks List */}
        <SortableContext 
          items={columnTasks.map(t => t.id)} 
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {columnTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <TaskCard
                  task={task}
                  onDelete={deleteTask}
                  onEdit={onEditTask}
                />
              </motion.div>
            ))}
          </div>
        </SortableContext>

        {/* Empty State */}
        {columnTasks.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <div 
              className="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center opacity-40"
              style={{ backgroundColor: `${color}20` }}
            >
              {icon}
            </div>
            <p className="text-gray-500 text-sm">No tasks yet</p>
            <p className="text-gray-400 text-xs mt-1">Add a task to get started</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}