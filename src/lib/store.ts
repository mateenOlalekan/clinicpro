// lib/store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type TaskStatus = 'todo' | 'start' | 'inprogress' | 'complete'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  createdAt: Date
}

interface KanbanStore {
  tasks: Task[]
  addTask: (title: string, description: string, status: TaskStatus) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  moveTask: (taskId: string, newStatus: TaskStatus, newIndex?: number) => void
  reorderTasks: (status: TaskStatus, startIndex: number, endIndex: number) => void
  getTasksByStatus: (status: TaskStatus) => Task[]
}

export const useKanbanStore = create<KanbanStore>()(
  persist(
    (set, get) => ({
      tasks: [
        {
          id: '1',
          title: 'Welcome to NextKanban!',
          description: 'Drag and drop me to different columns',
          status: 'todo',
          createdAt: new Date(),
        },
        {
          id: '2',
          title: 'Create amazing projects',
          description: 'Organize your workflow efficiently',
          status: 'start',
          createdAt: new Date(),
        },
        {
          id: '3',
          title: 'Customize your board',
          description: 'Add your own tasks and descriptions',
          status: 'inprogress',
          createdAt: new Date(),
        },
      ],

      addTask: (title, description, status) => {
        const newTask: Task = {
          id: Math.random().toString(36).substr(2, 9),
          title,
          description,
          status,
          createdAt: new Date(),
        }
        set((state) => ({
          tasks: [...state.tasks, newTask],
        }))
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        }))
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }))
      },

      moveTask: (taskId, newStatus, newIndex) => {
        set((state) => {
          const task = state.tasks.find((t) => t.id === taskId)
          if (!task) return state

          const otherTasks = state.tasks.filter((t) => t.id !== taskId)
          const targetTasks = otherTasks.filter((t) => t.status === newStatus)
          const remainingTasks = otherTasks.filter((t) => t.status !== newStatus)

          const updatedTask = { ...task, status: newStatus }
          let newTasks: Task[]

          if (newIndex !== undefined) {
            targetTasks.splice(newIndex, 0, updatedTask)
            newTasks = [...remainingTasks, ...targetTasks]
          } else {
            newTasks = [...remainingTasks, ...targetTasks, updatedTask]
          }

          return { tasks: newTasks }
        })
      },

      reorderTasks: (status, startIndex, endIndex) => {
        set((state) => {
          const statusTasks = state.tasks
            .filter((task) => task.status === status)
            .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
          
          const otherTasks = state.tasks.filter((task) => task.status !== status)
          
          const [removed] = statusTasks.splice(startIndex, 1)
          statusTasks.splice(endIndex, 0, removed)
          
          return { tasks: [...otherTasks, ...statusTasks] }
        })
      },

      getTasksByStatus: (status) => {
        return get().tasks
          .filter((task) => task.status === status)
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      },
    }),
    {
      name: 'kanban-storage',
    }
  )
)