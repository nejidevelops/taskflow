
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { useAuth } from '../auth/AuthContext'

import {
  getProjects,
  type Project
} from '../projects/projectService'

import {
  getTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
  type Task,
  type TaskStatus
} from './taskService'

function TasksPage() {
  const { user } = useAuth()

  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])

  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')

  const [loadingProjects, setLoadingProjects] = useState(true)
  const [loadingTasks, setLoadingTasks] = useState(false)
  const [saving, setSaving] = useState(false)

  // Load projects
  useEffect(() => {
    if (!user) {
      setProjects([])
      setSelectedProjectId('')
      setLoadingProjects(false)
      return
    }

    async function loadProjects() {
      try {
        setLoadingProjects(true)

        const data: Project[] = await getProjects(user!.id)

        setProjects(data)

        if (data.length > 0) {
          setSelectedProjectId(data[0].id)
        } else {
          setSelectedProjectId('')
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Failed to load projects.'
        )
      } finally {
        setLoadingProjects(false)
      }
    }

    loadProjects()
  }, [user])

  // Load tasks whenever the selected project changes
  useEffect(() => {
    if (!selectedProjectId) {
      setTasks([])
      return
    }

    async function loadTasks() {
      try {
        setLoadingTasks(true)

        const data: Task[] = await getTasks(selectedProjectId)

        setTasks(data)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Failed to load tasks.'
        )
      } finally {
        setLoadingTasks(false)
      }
    }

    loadTasks()
  }, [selectedProjectId])

  // Create task
  async function handleCreateTask(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!user || !selectedProjectId || !title.trim()) {
      toast.warning('Please enter a task title and select a project.')
      return
    }

    try {
      setSaving(true)

      const promise: Promise<Task> = createTask(
        user.id,
        selectedProjectId,
        {
          title: title.trim(),
          description: description.trim(),
          due_date: dueDate || undefined
        }
      )

      const toastResult = toast.promise(promise, {
        loading: 'Creating task...',
        success: 'Task created successfully!',
        error: 'Failed to create task.'
      })

      const newTask: Task = await (
        'unwrap' in toastResult && typeof toastResult.unwrap === 'function'
          ? toastResult.unwrap()
          : toastResult
      ) as Task

      setTasks((current) => [
        newTask,
        ...current
      ])

      setTitle('')
      setDescription('')
      setDueDate('')
    } catch (error) {
      console.error('Create task error:', error)
    } finally {
      setSaving(false)
    }
  }

  // Update task status
  async function handleStatusChange(
    taskId: string,
    status: TaskStatus
  ) {
    try {
      const promise: Promise<Task> = updateTaskStatus(
        taskId,
        status
      )

      const toastResult = await toast.promise(promise, {
        loading: 'Updating task status...',
        success: 'Task status updated!',
        error: 'Failed to update task status.'
      })

      const updated: Task = (
        typeof toastResult === 'object' &&
        toastResult !== null &&
        'unwrap' in toastResult &&
        typeof toastResult.unwrap === 'function'
          ? await toastResult.unwrap()
          : toastResult
      ) as Task

      setTasks((current) =>
        current.map((task) =>
          task.id === updated.id ? updated : task
        )
      )
    } catch (error) {
      console.error('Update task error:', error)
    }
  }

  // Delete task
  async function handleDeleteTask(taskId: string) {
    try {
      const promise: Promise<void> = deleteTask(taskId)

      await toast.promise(promise, {
        loading: 'Deleting task...',
        success: 'Task deleted successfully!',
        error: 'Failed to delete task.'
      })

      setTasks((current) =>
        current.filter((task) => task.id !== taskId)
      )
    } catch (error) {
      console.error('Delete task error:', error)
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <header>
          <h1 className="text-3xl font-bold">
            Task Management
          </h1>

          <p className="text-gray-500 mt-2">
            Organize and track your project tasks.
          </p>
        </header>

        {/* Project loading */}
        {loadingProjects ? (
          <p className="text-gray-500">
            Loading projects...
          </p>
        ) : projects.length === 0 ? (
          <p className="text-gray-500">
            You don't have any projects yet.
            Create a project before adding tasks.
          </p>
        ) : (
          <>
            {/* Project selector */}
            <section className="space-y-2">
              <label
                htmlFor="project"
                className="font-medium"
              >
                Select project
              </label>

              <select
                id="project"
                value={selectedProjectId}
                onChange={(event) =>
                  setSelectedProjectId(event.target.value)
                }
                className="w-full border rounded-md p-3"
              >
                {projects.map((project) => (
                  <option
                    key={project.id}
                    value={project.id}
                  >
                    {project.name}
                  </option>
                ))}
              </select>
            </section>

            {/* Create task form */}
            <form
              onSubmit={handleCreateTask}
              className="border rounded-lg p-6 space-y-4"
            >
              <h2 className="text-xl font-semibold">
                Create a task
              </h2>

              <input
                type="text"
                placeholder="Task title"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                required
                className="w-full border rounded-md p-3"
              />

              <textarea
                placeholder="Task description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                className="w-full border rounded-md p-3"
              />

              <input
                type="date"
                value={dueDate}
                onChange={(event) =>
                  setDueDate(event.target.value)
                }
                className="w-full border rounded-md p-3"
              />

              <button
                type="submit"
                disabled={saving || !selectedProjectId}
                className="bg-black text-white rounded-md px-5 py-3 disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create task'}
              </button>
            </form>

            {/* Task list */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">
                Project tasks
              </h2>

              {loadingTasks ? (
                <p className="text-gray-500">
                  Loading tasks...
                </p>
              ) : tasks.length === 0 ? (
                <p className="text-gray-500">
                  No tasks in this project yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {tasks.map((task) => (
                    <article
                      key={task.id}
                      className="border rounded-lg p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-semibold">
                            {task.title}
                          </h3>

                          <p className="text-gray-500 text-sm mt-1">
                            {task.description || 'No description'}
                          </p>

                          {task.due_date && (
                            <p className="text-sm mt-2">
                              Due: {task.due_date}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteTask(task.id)
                          }
                          className="text-red-600 text-sm hover:text-red-800"
                        >
                          Delete
                        </button>
                      </div>

                      {/* Task status */}
                      <div className="flex items-center gap-3">
                        <label
                          htmlFor={`status-${task.id}`}
                          className="text-sm font-medium"
                        >
                          Status
                        </label>

                        <select
                          id={`status-${task.id}`}
                          value={task.status}
                          onChange={(event) =>
                            handleStatusChange(
                              task.id,
                              event.target.value as TaskStatus
                            )
                          }
                          className="border rounded-md p-2 text-sm"
                        >
                          <option value="pending">
                            Pending
                          </option>

                          <option value="in_progress">
                            In progress
                          </option>

                          <option value="completed">
                            Completed
                          </option>
                        </select>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

      </div>
    </main>
  )
}

export default TasksPage
