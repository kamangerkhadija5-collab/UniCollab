
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Upload,
  FileText,
  Download,
  Loader2,
  Users,
  Crown,
  UserRound,
  Sparkles,
  FolderOpen,
  Plus,
  CheckCircle2,
  Clock3,
  XCircle
} from 'lucide-react'
import api from '../../services/api'

function Teams() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [requestingId, setRequestingId] = useState(null)

  const [teamFiles, setTeamFiles] = useState({})
  const [selectedFiles, setSelectedFiles] = useState({})
  const [uploading, setUploading] = useState({})
  const [fileErrors, setFileErrors] = useState({})

  const token = localStorage.getItem('token')

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams', config)
      setTeams(response.data.teams || [])
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load teams.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeams()
  }, [])

  useEffect(() => {
    if (!teams.length) {
      setTeamFiles({})
      return
    }

    let cancelled = false

    const fetchTeamFiles = async () => {
      const results = await Promise.allSettled(
        teams.map(team =>
          api.get(`/files/${team._id}`, config)
        )
      )

      if (cancelled) return

      const filesMap = {}

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          filesMap[teams[index]._id] =
            result.value.data.files || []
        }
      })

      setTeamFiles(filesMap)
    }

    fetchTeamFiles()

    return () => {
      cancelled = true
    }
  }, [teams])

  const handleJoinTeam = async (teamId) => {
    try {
      setRequestingId(teamId)

      const response = await api.post(
        `/teams/${teamId}/join`,
        {},
        config
      )

      alert(response.data.message || 'Join request sent!')

      await fetchTeams()
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Failed to send join request.'
      )
    } finally {
      setRequestingId(null)
    }
  }

  const handleFileChange = (teamId, file) => {
    setSelectedFiles(prev => ({
      ...prev,
      [teamId]: file || null
    }))

    setFileErrors(prev => ({
      ...prev,
      [teamId]: ''
    }))
  }

  const handleUpload = async (e, teamId) => {
    e.preventDefault()

    const form = e.currentTarget
    const file = selectedFiles[teamId]

    if (!file) {
      setFileErrors(prev => ({
        ...prev,
        [teamId]: 'Please select a file first.'
      }))
      return
    }

    const formData = new FormData()
    formData.append('file', file)

    setUploading(prev => ({
      ...prev,
      [teamId]: true
    }))

    setFileErrors(prev => ({
      ...prev,
      [teamId]: ''
    }))

    try {
      const response = await api.post(
        `/files/${teamId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setTeamFiles(prev => ({
        ...prev,
        [teamId]: [
          response.data.file,
          ...(prev[teamId] || [])
        ]
      }))

      setSelectedFiles(prev => ({
        ...prev,
        [teamId]: null
      }))

      form.reset()

      alert('File uploaded successfully!')
    } catch (err) {
      setFileErrors(prev => ({
        ...prev,
        [teamId]:
          err.response?.data?.message ||
          'File upload failed.'
      }))
    } finally {
      setUploading(prev => ({
        ...prev,
        [teamId]: false
      }))
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f7fc] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">
            Loading teams...
          </p>
        </div>
      </div>
    )
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-[#f8f7fc] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-8 text-center max-w-md w-full">
          <XCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Unable to Load Teams
          </h2>
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f7fc] px-4 sm:px-6 lg:px-8 py-8 sm:py-10">

      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-5 mb-9">

          <div>
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-xs font-semibold mb-4">
              <Sparkles size={14} />
              Team Collaboration
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 tracking-tight">
              Explore Teams
            </h1>

            <p className="text-gray-500 mt-2 text-sm sm:text-base">
              Discover teams and find collaboration opportunities.
            </p>
          </div>

          <Link
            to="/teams/create"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-xl font-semibold shadow-md shadow-blue-200 transition duration-200"
          >
            <Plus size={19} />
            Create Team
          </Link>

        </div>

        {/* Team Count */}
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-100 p-2.5 rounded-xl text-blue-600">
            <Users size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Available Teams
            </h2>
            <p className="text-sm text-gray-500">
              {teams.length} {teams.length === 1 ? 'team' : 'teams'} found
            </p>
          </div>
        </div>

        {/* Empty State */}
        {teams.length === 0 ? (
          <div className="bg-white border border-blue-100 rounded-2xl shadow-sm text-center py-16 px-6">

            <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Users size={35} className="text-purple-400" />
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              No Teams Available
            </h2>

            <p className="text-gray-500 mt-2 mb-6">
              Be the first to create a team and start collaborating!
            </p>

            <Link
              to="/teams/create"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition"
            >
              <Plus size={18} />
              Create Your First Team
            </Link>

          </div>
        ) : (

          /* Teams Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

            {teams.map(team => {
              const isLeader = team.isLeader
              const isMember = team.isMember
              const hasPending = team.hasPendingRequest

              return (
                <div
                  key={team._id}
                  className="bg-white border border-blue-100 rounded-2xl shadow-sm hover:shadow-lg hover:shadow-blue-100 hover:-translate-y-1 transition duration-300 overflow-hidden flex flex-col"
                >

                  {/* Card Top */}
                  <div className="h-2 bg-gradient-to-r from-purple-400 via-blue-500 to-purple-300" />

                  <div className="p-6 flex flex-col flex-1">

                    {/* Team Heading */}
                    <div className="flex items-start gap-3 mb-4">

                      <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                        <Users size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-bold text-gray-800 break-words">
                          {team.name}
                        </h2>

                        <p className="text-xs text-blue-500 font-medium mt-1">
                          Student Collaboration Team
                        </p>
                      </div>

                    </div>

                    {/* Description */}
                    <p className="text-gray-500 text-sm leading-6 mb-5 line-clamp-3">
                      {team.description || 'No description provided.'}
                    </p>

                    {/* Team Information */}
                    <div className="bg-blue-50/70 rounded-xl p-4 space-y-3 mb-5">

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-blue-500">
                          <Crown size={16} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-gray-400">
                            Team Leader
                          </p>
                          <p className="text-sm font-semibold text-gray-700 truncate">
                            {team.leader?.fullName || 'Unknown'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-blue-500">
                          <UserRound size={16} />
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">
                            Team Members
                          </p>
                          <p className="text-sm font-semibold text-gray-700">
                            {team.members?.length || 1} Members
                          </p>
                        </div>
                      </div>

                    </div>

                    {/* Required Skills */}
                    <div className="mb-6 flex-1">

                      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                        Required Skills
                      </h3>

                      <div className="flex flex-wrap gap-2">

                        {team.requiredSkills?.length > 0 ? (
                          team.requiredSkills.map((skill, index) => (
                            <span
                              key={`${team._id}-${skill}-${index}`}
                              className="bg-blue-50 border border-blue-100 text-blue-700 text-xs px-3 py-1.5 rounded-full font-medium"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400">
                            No specific skills listed.
                          </span>
                        )}

                      </div>

                    </div>

                    {/* Membership Status */}
                    <div className="mt-auto">

                      {isLeader ? (
                        <button
                          disabled
                          className="w-full flex items-center justify-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 py-3 rounded-xl font-semibold text-sm cursor-default"
                        >
                          <Crown size={17} />
                          Team Leader
                        </button>
                      ) : isMember ? (
                        <button
                          disabled
                          className="w-full flex items-center justify-center gap-2 bg-green-50 text-green-700 border border-green-200 py-3 rounded-xl font-semibold text-sm cursor-default"
                        >
                          <CheckCircle2 size={17} />
                          Joined
                        </button>
                      ) : hasPending ? (
                        <button
                          disabled
                          className="w-full flex items-center justify-center gap-2 bg-amber-50 text-amber-700 border border-amber-200 py-3 rounded-xl font-semibold text-sm cursor-default"
                        >
                          <Clock3 size={17} />
                          Request Pending
                        </button>
                      ) : (
                        <button
                          onClick={() => handleJoinTeam(team._id)}
                          disabled={requestingId === team._id}
                          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 font-semibold text-sm transition shadow-sm shadow-blue-100 disabled:opacity-50"
                        >
                          {requestingId === team._id ? (
                            <>
                              <Loader2 size={17} className="animate-spin" />
                              Sending Request...
                            </>
                          ) : (
                            <>
                              <Plus size={17} />
                              Request to Join
                            </>
                          )}
                        </button>
                      )}

                    </div>

                    {/* Shared Files */}
                    {Object.prototype.hasOwnProperty.call(
                      teamFiles,
                      team._id
                    ) && (
                      <div className="mt-6 pt-5 border-t border-blue-100">

                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                            <FolderOpen size={19} />
                          </div>

                          <div>
                            <h3 className="font-bold text-gray-800 text-sm">
                              Shared Files
                            </h3>
                            <p className="text-xs text-gray-400">
                              Team resources
                            </p>
                          </div>
                        </div>

                        {/* Upload Form */}
                        <form
                          onSubmit={e => handleUpload(e, team._id)}
                          className="space-y-3"
                        >

                          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-blue-200 hover:border-purple-400 bg-blue-50/50 rounded-xl p-4 cursor-pointer transition">

                            <Upload size={22} className="text-blue-500" />

                            <span className="text-xs font-semibold text-blue-700 text-center break-all">
                              {selectedFiles[team._id]?.name || 'Choose a file to upload'}
                            </span>

                            <span className="text-[11px] text-gray-400">
                              PDF, DOC, PPT, XLS, Images and more
                            </span>

                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"
                              onChange={e =>
                                handleFileChange(
                                  team._id,
                                  e.target.files[0]
                                )
                              }
                              className="hidden"
                            />

                          </label>

                          <button
                            type="submit"
                            disabled={
                              uploading[team._id] ||
                              !selectedFiles[team._id]
                            }
                            className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                          >
                            {uploading[team._id] ? (
                              <>
                                <Loader2 size={16} className="animate-spin" />
                                Uploading...
                              </>
                            ) : (
                              <>
                                <Upload size={16} />
                                Upload File
                              </>
                            )}
                          </button>

                        </form>

                        {/* Upload Error */}
                        {fileErrors[team._id] && (
                          <p className="text-red-500 text-xs mt-3 bg-red-50 p-3 rounded-lg">
                            {fileErrors[team._id]}
                          </p>
                        )}

                        {/* Shared File List */}
                        <div className="mt-5 space-y-2">

                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                            Available Files
                          </p>

                          {(teamFiles[team._id] || []).length === 0 ? (
                            <div className="text-center py-5 bg-gray-50 rounded-xl">
                              <FileText size={23} className="text-gray-300 mx-auto mb-2" />
                              <p className="text-xs text-gray-400">
                                No files shared yet.
                              </p>
                            </div>
                          ) : (
                            teamFiles[team._id].map(file => (
                              <div
                                key={file._id}
                                className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-blue-50/70 border border-gray-100 rounded-xl p-3 transition"
                              >

                                <div className="flex items-center gap-3 min-w-0">

                                  <div className="w-9 h-9 shrink-0 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                                    <FileText size={17} />
                                  </div>

                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-gray-700 truncate">
                                      {file.originalName}
                                    </p>

                                    <p className="text-[11px] text-gray-400 mt-1">
                                      {formatSize(file.size)}
                                      {' · '}
                                      {file.uploadedBy?.fullName || 'Student'}
                                    </p>
                                  </div>

                                </div>

                                <a
                                  href={file.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-9 h-9 shrink-0 rounded-lg bg-white border border-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center transition"
                                  title="Open file"
                                >
                                  <Download size={17} />
                                </a>

                              </div>
                            ))
                          )}

                        </div>

                      </div>
                    )}

                  </div>
                </div>
              )
            })}

          </div>
        )}

      </div>
    </div>
  )
}

export default Teams
