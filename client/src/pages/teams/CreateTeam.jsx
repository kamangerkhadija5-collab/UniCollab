
import { useState } from 'react'
import api from '../../services/api'

function CreateTeam() {
  const [form, setForm] = useState({
    name: '',
    description: '',
    requiredSkills: []
  })

  const [skillInput, setSkillInput] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const addSkill = () => {
    const skill = skillInput.trim()

    if (skill && !form.requiredSkills.includes(skill)) {
      setForm({
        ...form,
        requiredSkills: [...form.requiredSkills, skill]
      })
      setSkillInput('')
    }
  }

  const removeSkill = (skill) => {
    setForm({
      ...form,
      requiredSkills: form.requiredSkills.filter(
        item => item !== skill
      )
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      await api.post('/teams', form, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      setMessage('Team created successfully!')

      setForm({
        name: '',
        description: '',
        requiredSkills: []
      })

    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Failed to create team.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f7fc] px-4 py-10 sm:px-8">

      <div className="max-w-3xl mx-auto">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <span>✦</span>
            Team Management
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">
            Create Your Team
          </h1>

          <p className="text-gray-500 text-base">
            Build your team and connect with students who have
            the right skills for your project.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden">

          <div className="h-2 bg-gradient-to-r from-purple-400 via-blue-500 to-purple-300" />

          <form onSubmit={handleSubmit} className="p-6 sm:p-9 space-y-7">

            {/* Team Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Team Name
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your team name"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-gray-700 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-blue-100 placeholder:text-gray-400"
                required
              />

              <p className="text-xs text-gray-400 mt-2">
                Choose a unique and meaningful name for your team.
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Team Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Tell students about your team and its goals..."
                rows="5"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-gray-700 outline-none resize-none transition focus:border-purple-400 focus:ring-4 focus:ring-blue-100 placeholder:text-gray-400"
              />

              <p className="text-xs text-gray-400 mt-2">
                Briefly explain what your team is working on.
              </p>
            </div>

            {/* Required Skills */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Required Skills
              </label>

              <p className="text-sm text-gray-500 mb-3">
                Add the skills you are looking for in team members.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">

                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkill()
                    }
                  }}
                  placeholder="e.g. Python, React, Machine Learning"
                  className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-3.5 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-blue-100 placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={addSkill}
                  className="bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold px-7 py-3 rounded-xl transition duration-200"
                >
                  + Add Skill
                </button>

              </div>

              {/* Skill Tags */}
              {form.requiredSkills.length > 0 && (
                <div className="mt-5">

                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    Added Skills ({form.requiredSkills.length})
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {form.requiredSkills.map(skill => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-blue-100 transition"
                      >
                        {skill}
                        <span className="text-purple-400 font-bold">×</span>
                      </button>
                    ))}

                  </div>

                  <p className="text-xs text-gray-400 mt-3">
                    Click a skill to remove it.
                  </p>

                </div>
              )}
            </div>

            {/* Message */}
            {message && (
              <div className={`rounded-xl p-4 text-sm font-medium border ${
                message === 'Team created successfully!'
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-red-50 border-red-200 text-red-600'
              }`}>
                {message}
              </div>
            )}

            {/* Submit */}
            <div className="pt-5 border-t border-gray-100">

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-semibold shadow-md shadow-blue-200 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Team...' : 'Create Team →'}
              </button>

              <p className="text-center text-xs text-gray-400 mt-4">
                Make sure your team information is correct before submitting.
              </p>

            </div>

          </form>
        </div>

      </div>
    </div>
  )
}

export default CreateTeam
