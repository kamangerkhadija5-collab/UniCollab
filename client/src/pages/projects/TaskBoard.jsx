
import { useEffect, useState } from 'react'
import {
  LayoutGrid,
  Plus,
  CalendarDays,
  UserRound,
  ClipboardList,
  Loader2,
  Sparkles,
  Clock3,
  CheckCircle2,
  Circle,
  ListTodo
} from 'lucide-react'
import api from '../../services/api'

function TaskBoard() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignedTo: ''
  })
  const [loading, setLoading] = useState(true)

  const config = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  }

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get('/projects', config)
        const projectList = response.data.projects || []
        setProjects(projectList)

        if (projectList.length > 0) {
          setSelectedProject(projectList[0]._id)
        }
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to load projects')
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  const fetchTasks = async () => {
    if (!selectedProject) return

    try {
      const response = await api.get(
        `/tasks/project/${selectedProject}`,
        config
      )
      setTasks(response.data.tasks || [])
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to load tasks')
    }
  }

  useEffect(() => {
    if (selectedProject) {
      setForm((prev) => ({ ...prev, assignedTo: '' }))
      fetchTasks()
    }
  }, [selectedProject])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!selectedProject) {
      alert('Please select a project first')
      return
    }

    try {
      await api.post(
        '/tasks',
        { ...form, project: selectedProject },
        config
      )

      alert('Task created successfully')

      setForm({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        assignedTo: ''
      })

      fetchTasks()
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create task')
    }
  }

  const updateStatus = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}/status`, { status }, config)
      fetchTasks()
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status')
    }
  }

  const columns = [
    {
      status: 'todo',
      title: 'To Do',
      icon: Circle,
      color: 'text-blue-600',
      badge: 'bg-blue-100 text-blue-700',
      border: 'border-blue-200'
    },
    {
      status: 'in-progress',
      title: 'In Progress',
      icon: Clock3,
      color: 'text-blue-600',
      badge: 'bg-violet-100 text-violet-700',
      border: 'border-violet-200'
    },
    {
      status: 'done',
      title: 'Done',
      icon: CheckCircle2,
      color: 'text-fuchsia-600',
      badge: 'bg-fuchsia-100 text-fuchsia-700',
      border: 'border-fuchsia-200'
    }
  ]

  const activeProject = projects.find((p) => p._id === selectedProject)

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f7fc] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-500 font-medium">
            Loading Task Board...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f7fc] px-4 sm:px-6 lg:px-8 py-8">

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-xs font-semibold mb-4">
            <Sparkles size={14} />
            Project Management
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
                Kanban Board
              </h1>

              <p className="text-gray-500 mt-2">
                Organize tasks and track your team's progress.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-white border border-blue-100 rounded-xl px-4 py-3 shadow-sm">
              <LayoutGrid size={20} className="text-blue-600" />
              <span className="text-sm font-semibold text-gray-700">
                Task Management
              </span>
            </div>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl text-center border border-blue-100 shadow-sm">

            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <ClipboardList size={30} className="text-blue-600" />
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              No Projects Found
            </h2>

            <p className="text-gray-500 mt-2 max-w-md mx-auto">
              Create a project under your team to start managing tasks.
            </p>

          </div>
        ) : (
          <>

            {/* Project Selector */}
            <div className="bg-white border border-blue-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-7">

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                  <LayoutGrid size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-800">
                    Select Project
                  </h2>
                  <p className="text-xs text-gray-400">
                    Choose a project to view its tasks
                  </p>
                </div>
              </div>

              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="border border-gray-200 rounded-xl p-3.5 w-full bg-white text-gray-700 outline-none focus:border-purple-400 focus:ring-4 focus:ring-blue-100 transition"
              >
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name || project.title}
                  </option>
                ))}
              </select>

            </div>

            {/* Create Task Form */}
            <div className="bg-white border border-blue-100 rounded-2xl shadow-sm mb-8 overflow-hidden">

              <div className="h-1.5 bg-gradient-to-r from-purple-400 via-blue-500 to-purple-300" />

              <form
                onSubmit={handleSubmit}
                className="p-5 sm:p-7 space-y-5"
              >

                <div className="flex items-center gap-3 mb-2">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                    <Plus size={23} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Create New Task
                    </h2>
                    <p className="text-sm text-gray-400">
                      Add a task to your selected project.
                    </p>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Task Title
                  </label>

                  <input
                    required
                    placeholder="Enter task title"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="border border-gray-200 rounded-xl p-3.5 w-full outline-none focus:border-purple-400 focus:ring-4 focus:ring-blue-100 transition placeholder:text-gray-400"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>

                  <textarea
                    placeholder="Describe the task..."
                    rows="3"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="border border-gray-200 rounded-xl p-3.5 w-full outline-none resize-none focus:border-purple-400 focus:ring-4 focus:ring-blue-100 transition placeholder:text-gray-400"
                  />
                </div>

                {/* Additional Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Priority
                    </label>

                    <select
                      value={form.priority}
                      onChange={(e) =>
                        setForm({ ...form, priority: e.target.value })
                      }
                      className="border border-gray-200 rounded-xl p-3.5 w-full bg-white outline-none focus:border-purple-400 focus:ring-4 focus:ring-blue-100"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Due Date
                    </label>

                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) =>
                        setForm({ ...form, dueDate: e.target.value })
                      }
                      className="border border-gray-200 rounded-xl p-3.5 w-full bg-white outline-none focus:border-purple-400 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Assign To
                    </label>

                    <select
                      value={form.assignedTo}
                      onChange={(e) =>
                        setForm({ ...form, assignedTo: e.target.value })
                      }
                      className="border border-gray-200 rounded-xl p-3.5 w-full bg-white outline-none focus:border-purple-400 focus:ring-4 focus:ring-blue-100"
                    >
                      <option value="">Unassigned</option>

                      {activeProject?.team?.members?.map(
                        (member) =>
                          member.user && (
                            <option
                              key={member.user._id || member.user}
                              value={member.user._id || member.user}
                            >
                              {member.user.fullName || 'Team Member'}
                            </option>
                          )
                      )}
                    </select>
                  </div>

                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-7 py-3.5 rounded-xl hover:bg-blue-700 transition font-semibold shadow-md shadow-blue-100"
                >
                  <Plus size={19} />
                  Add Task
                </button>

              </form>
            </div>

            {/* Kanban Columns */}
            <div className="mb-5 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                <ListTodo size={21} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Task Overview
                </h2>
                <p className="text-sm text-gray-400">
                  Drag tasks between columns to update their status.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              {columns.map((column) => {
                const ColumnIcon = column.icon
                const columnTasks = tasks.filter(
                  (task) => task.status === column.status
                )

                return (
                  <div
                    key={column.status}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      const taskId = e.dataTransfer.getData('taskId')
                      if (taskId) {
                        updateStatus(taskId, column.status)
                      }
                    }}
                    className="bg-blue-50/80 rounded-2xl p-4 sm:p-5 min-h-[350px] border border-blue-100"
                  >

                    {/* Column Header */}
                    <div className="flex justify-between items-center mb-5">

                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-xl bg-white flex items-center justify-center ${column.color}`}>
                          <ColumnIcon size={19} />
                        </div>

                        <h2 className="font-bold text-gray-800">
                          {column.title}
                        </h2>
                      </div>

                      <span className={`${column.badge} text-xs px-3 py-1.5 rounded-full font-bold`}>
                        {columnTasks.length}
                      </span>

                    </div>

                    {/* Task Cards */}
                    {columnTasks.length === 0 ? (
                      <div className="border-2 border-dashed border-blue-200 rounded-xl py-10 px-4 text-center">
                        <ClipboardList size={25} className="text-purple-300 mx-auto mb-2" />
                        <p className="text-sm text-gray-400">
                          No tasks here yet
                        </p>
                      </div>
                    ) : (
                      columnTasks.map((task) => (

                        <div
                          key={task._id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('taskId', task._id)
                          }}
                          className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-blue-100 cursor-grab active:cursor-grabbing hover:shadow-md hover:shadow-blue-100 transition duration-200"
                        >

                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className="font-bold text-gray-800 text-sm leading-5">
                              {task.title}
                            </h3>

                            <span className="text-purple-400 shrink-0">
                              <ClipboardList size={17} />
                            </span>
                          </div>

                          {task.description && (
                            <p className="text-sm text-gray-500 leading-5 my-3">
                              {task.description}
                            </p>
                          )}

                          {/* Priority */}
                          <div className="flex flex-wrap gap-2 items-center my-3">

                            <span className={`capitalize text-xs px-2.5 py-1 rounded-lg font-semibold ${
                              task.priority === 'high'
                                ? 'bg-red-50 text-red-600'
                                : task.priority === 'low'
                                ? 'bg-gray-100 text-gray-600'
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {task.priority} Priority
                            </span>

                          </div>

                          {/* Assignment */}
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                            <UserRound size={14} className="text-blue-500 shrink-0" />
                            <span className="truncate">
                              {task.assignedTo?.fullName || 'Unassigned'}
                            </span>
                          </div>

                          {/* Due Date */}
                          {task.dueDate && (
                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                              <CalendarDays size={14} className="text-blue-500" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </div>
                          )}

                          {/* Status Select */}
                          <div className="pt-3 border-t border-gray-100">
                            <label className="text-xs text-gray-400 font-medium mb-2 block">
                              Update Status
                            </label>

                            <select
                              value={task.status}
                              onChange={(e) =>
                                updateStatus(task._id, e.target.value)
                              }
                              className="border border-blue-100 rounded-lg p-2.5 w-full text-sm bg-blue-50/50 text-gray-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-blue-100"
                            >
                              <option value="todo">To Do</option>
                              <option value="in-progress">In Progress</option>
                              <option value="done">Done</option>
                            </select>
                          </div>

                        </div>

                      ))
                    )}

                  </div>
                )
              })}

            </div>
          </>
        )}

      </div>
    </div>
  )
}

export default TaskBoard
