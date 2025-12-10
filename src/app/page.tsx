// app/page.tsx
'use client'

import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import { ClipboardList, Play, Clock, CheckCircle } from 'lucide-react'
import { useState } from 'react'

import Column from '@/components/Columns'
import Header from '@/components/Header'
import TaskModal from '@/components/TaskModal'
import { Task, TaskStatus, useKanbanStore } from '@/lib/store'

const COLUMNS = [
  {
    status: 'todo' as TaskStatus,
    title: 'To Do',
    description: 'Tasks to be started',
    color: '#6B7280',
    icon: <ClipboardList className="h-5 w-5" style={{ color: '#6B7280' }} />,
  },
  {
    status: 'start' as TaskStatus,
    title: 'Start',
    description: 'Ready to begin',
    color: '#F59E0B',
    icon: <Play className="h-5 w-5" style={{ color: '#F59E0B' }} />,
  },
  {
    status: 'inprogress' as TaskStatus,
    title: 'In Progress',
    description: 'Currently working',
    color: '#3B82F6',
    icon: <Clock className="h-5 w-5" style={{ color: '#3B82F6' }} />,
  },
  {
    status: 'complete' as TaskStatus,
    title: 'Complete',
    description: 'Finished tasks',
    color: '#10B981',
    icon: <CheckCircle className="h-5 w-5" style={{ color: '#10B981' }} />,
  },
]

export default function KanbanBoard() {
  const { moveTask, reorderTasks } = useKanbanStore()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo')

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragOver = (event: DragOverEvent) => {
    // Optional: Add visual feedback during drag over
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    setActiveId(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    // Find the tasks and columns
    const activeElement = active.data.current
    const overElement = over.data.current

    if (!activeElement || !overElement) return

    // Case 1: Dropping a task over another task (reordering)
    if (activeElement.type === 'task' && overElement.type === 'task') {
      if (activeElement.task.status === overElement.task.status) {
        const tasks = useKanbanStore.getState().getTasksByStatus(activeElement.task.status)
        const activeIndex = tasks.findIndex(t => t.id === activeId)
        const overIndex = tasks.findIndex(t => t.id === overId)
        
        if (activeIndex !== overIndex) {
          reorderTasks(activeElement.task.status, activeIndex, overIndex)
        }
      } else {
        // Moving to different column at specific position
        moveTask(activeId, overElement.task.status)
      }
    }

    // Case 2: Dropping a task over a column
    if (activeElement.type === 'task' && overElement.type === 'column') {
      moveTask(activeId, overElement.status)
    }
  }

  const handleAddTask = (status: TaskStatus) => {
    setDefaultStatus(status)
    setEditingTask(null)
    setIsModalOpen(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Your Workflow Board
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Drag and drop tasks between columns to organize your workflow. 
            Everything is automatically saved to your browser.
          </p>
        </motion.div>

        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
          >
            {COLUMNS.map((column) => (
              <motion.div
                key={column.status}
                variants={{
                  hidden: { opacity: 0, scale: 0.9 },
                  visible: { opacity: 1, scale: 1 }
                }}
                className="h-full"
              >
                <Column
                  {...column}
                  onAddTask={handleAddTask}
                  onEditTask={handleEditTask}
                />
              </motion.div>
            ))}
          </motion.div>
        </DndContext>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={editingTask}
        defaultStatus={defaultStatus}
      />
    </div>
  )
}