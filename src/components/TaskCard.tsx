'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import { GripVertical, Trash2, Edit } from 'lucide-react'
import { Task } from '@/lib/store'
import { useState } from 'react'

interface TaskCardProps {
  task: Task
  onDelete?: (id: string) => void
  onEdit?: (task: Task) => void
}

export default function TaskCard({ task, onDelete, onEdit }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: 'task', task },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || undefined,
  }

  // Ensure createdAt is valid
  const createdDate =
    task.createdAt instanceof Date
      ? task.createdAt
      : new Date(task.createdAt)

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{
        opacity: isDragging ? 0.5 : 1,
        scale: isDragging ? 1.04 : 1,
      }}
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.2 },
      }}
      className="group select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`bg-white rounded-xl shadow-md border border-gray-200/60 
          transition-all duration-200 cursor-grab active:cursor-grabbing
          ${isDragging ? 'shadow-xl ring-2 ring-blue-500 ring-opacity-50' : ''}
          hover:shadow-lg`}
      >
        <div className="p-4">
          {/* HEADER WITH HANDLE */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-sm leading-6 line-clamp-2">
                {task.title}
              </h3>
            </div>

            {/* Drag handle */}
            <motion.div
              {...listeners}
              className="p-1 cursor-grab active:cursor-grabbing"
              animate={{ opacity: isHovered || isDragging ? 1 : 0 }}
            >
              <GripVertical className="h-4 w-4 text-gray-400" />
            </motion.div>
          </div>

          {/* DESCRIPTION */}
          {task.description && (
            <p className="text-gray-600 text-sm mt-2 line-clamp-3">
              {task.description}
            </p>
          )}

          {/* ACTIONS */}
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: isHovered ? 1 : 0,
              height: isHovered ? 'auto' : 0,
            }}
            className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100"
          >
            <span className="text-xs text-gray-500">
              {createdDate.toLocaleDateString()}
            </span>

            <div className="flex items-center space-x-1">
              <button
                onClick={() => onEdit?.(task)}
                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <Edit className="h-3 w-3" />
              </button>

              <button
                onClick={() => onDelete?.(task.id)}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
