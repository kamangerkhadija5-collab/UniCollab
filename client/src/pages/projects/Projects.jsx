
import { useEffect, useState } from 'react'
import {
  FolderKanban,
  Plus,
  CalendarDays,
  Users,
  User,
  ClipboardList,
  ArrowUpRight,
  Sparkles,
  Layers,
  CheckCircle2,
  Clock,
  ChevronDown
} from 'lucide-react'
import api from '../../services/api'

function Projects() {
  const [projects, setProjects] = useState([])
  const [teams, setTeams] = useState([])
  const [form, setForm] = useState({
    name: '',
    description: '',
    team: '',
    deadline: ''
  })
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(true)

  const token = localStorage.getItem('token')
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  }

  const fetchData = async () => {
    try {
      const [projectRes, teamRes] = await Promise.all([
        api.get('/projects', config),
        api.get('/teams', config)
      ])

      setProjects(projectRes.data.projects)
      setTeams(teamRes.data.teams)
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const response = await api.post('/projects', form, config)
      alert(response.data.message)

      setForm({
        name: '',
        description: '',
        team: '',
        deadline: ''
      })

      fetchData()
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create project')
    }
  }

  const completed = projects.filter(
    project => Number(project.progress) >= 100
  ).length

  const active = projects.filter(
    project => Number(project.progress) < 100
  ).length

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Loading your projects...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 rounded-3xl p-7 sm:p-9 mb-8 text-white shadow-lg">

        <div className="absolute -right-10 -top-20 w-64 h-64 bg-white/10 rounded-full" />
        <div className="absolute right-40 -bottom-28 w-56 h-56 bg-white/10 rounded-full" />

        <div className="relative z-10 flex flex-col sm:flex-row justify-between gap-6 items-start sm:items-center">

          <div>
            <div className="flex items-center gap-2 text-blue-100 text-sm font-medium mb-3">
              <Sparkles size={17} />
              YOUR WORKSPACE
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold mb-3">
              My Projects
            </h1>

            <p className="text-blue-100 max-w-lg text-sm sm:text-base">
              Bring your ideas to life, collaborate with your team,
              and keep track of your progress.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm)
              if (!showForm) {
                document.getElementById('create-project')?.scrollIntoView({
                  behavior: 'smooth'
                })
              }
            }}
            className="flex items-center gap-2 bg-white text-blue-700 px-5 py-3 rounded-xl font-semibold shadow-md hover:bg-blue-50 hover:scale-105 transition duration-300"
          >
            <Plus size={19} />
            New Project
          </button>

        </div>

        {/* Statistics */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">

          <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl p-4 hover:bg-white/25 transition">
            <div className="flex justify-between items-center">
              <p className="text-blue-100 text-sm">Total Projects</p>
              <FolderKanban size={20} />
            </div>
            <h2 className="text-3xl font-bold mt-2">{projects.length}</h2>
          </div>

          <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl p-4 hover:bg-white/25 transition">
            <div className="flex justify-between items-center">
              <p className="text-blue-100 text-sm">In Progress</p>
              <Clock size={20} />
            </div>
            <h2 className="text-3xl font-bold mt-2">{active}</h2>
          </div>

          <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl p-4 hover:bg-white/25 transition">
            <div className="flex justify-between items-center">
              <p className="text-blue-100 text-sm">Completed</p>
              <CheckCircle2 size={20} />
            </div>
            <h2 className="text-3xl font-bold mt-2">{completed}</h2>
          </div>

        </div>
      </div>

      {/* Create Project */}
      <div
        id="create-project"
        className="bg-white border border-gray-200 rounded-2xl shadow-sm mb-10 overflow-hidden transition-all duration-300"
      >

        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full flex items-center justify-between p-5 sm:p-6 text-left hover:bg-blue-50/40 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
              <Plus className="text-blue-600" size={23} />
            </div>

            <div>
              <h2 className="font-bold text-lg text-gray-800">
                Create New Project
              </h2>
              <p className="text-sm text-gray-500">
                Start something amazing with your team.
              </p>
            </div>
          </div>

          <ChevronDown
            size={21}
            className={`text-gray-500 transition-transform duration-300 ${
              showForm ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showForm && (
          <div className="px-5 sm:px-6 pb-6 border-t border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-5 pt-5">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Project Name
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. AI Based Web Application"
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Select Team
                  </label>
                  <select
                    name="team"
                    value={form.team}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition"
                  >
                    <option value="">Choose your team</option>
                    {teams.map(team => (
                      <option key={team._id} value={team._id}>
                        {team.name}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Project Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="What is your project about?"
                  rows="3"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 resize-none outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition"
                />
              </div>

              <div className="max-w-md">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Project Deadline
                </label>
                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition"
                />
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition duration-200"
              >
                <Plus size={19} />
                Create Project
              </button>

            </form>
          </div>
        )}
      </div>

      {/* Projects Heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Your Team Projects
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Everything your team is currently working on.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-sm text-blue-600 font-medium">
          <Layers size={18} />
          {projects.length} Projects
        </div>
      </div>

      {/* Project Cards */}
      {projects.length === 0 ? (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl py-16 px-5 text-center">
          <div className="w-20 h-20 bg-white shadow-sm rounded-2xl flex items-center justify-center mx-auto mb-5">
            <FolderKanban size={35} className="text-blue-600" />
          </div>

          <h3 className="text-xl font-bold text-gray-800">
            No Projects Yet
          </h3>

          <p className="text-gray-500 text-sm mt-2 mb-5">
            Your next big idea starts with creating a project.
          </p>

          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-700 transition"
          >
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {projects.map((project, index) => {
            const progress = Math.min(
              100,
              Math.max(0, Number(project.progress) || 0)
            )

            const isCompleted = progress >= 100

            return (
              <div
                key={project._id}
                className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-blue-200 transition-all duration-300"
              >

                {/* Card Top */}
                <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-500" />

                <div className="p-6">

                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-100 group-hover:scale-110 flex items-center justify-center transition duration-300">
                      <FolderKanban size={24} className="text-blue-600" />
                    </div>

                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                      isCompleted
                        ? 'bg-green-50 text-green-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}>
                      {isCompleted ? 'Completed' : project.status || 'Active'}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-700 transition">
                    {project.name}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2 leading-relaxed line-clamp-2 min-h-[40px]">
                    {project.description || 'No description provided.'}
                  </p>

                  {/* Details */}
                  <div className="space-y-3 mt-5 py-4 border-y border-gray-100">

                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                        <Users size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Team</p>
                        <p className="font-medium text-gray-700">
                          {project.team?.name || 'Not available'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                        <User size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Created By</p>
                        <p className="font-medium text-gray-700">
                          {project.createdBy?.fullName || 'Unknown'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                        <CalendarDays size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Deadline</p>
                        <p className="font-medium text-gray-700">
                          {project.deadline
                            ? new Date(project.deadline).toLocaleDateString()
                            : 'Not set'}
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Progress */}
                  <div className="mt-5">

                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2">
                        <ClipboardList size={17} className="text-blue-600" />
                        <span className="text-sm font-semibold text-gray-700">
                          Project Progress
                        </span>
                      </div>

                      <span className="text-sm font-bold text-blue-600">
                        {progress}%
                      </span>
                    </div>

                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      <p className="text-xs text-gray-500">
                        {project.completedTasks || 0} of {project.totalTasks || 0} tasks completed
                      </p>

                      <span className="text-blue-600 group-hover:translate-x-1 transition-transform">
                        <ArrowUpRight size={18} />
                      </span>
                    </div>

                  </div>

                </div>
              </div>
            )
          })}

        </div>
      )}

    </div>
  )
}

export default Projects
