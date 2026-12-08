
import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { MessageCircle, Send, Users, Wifi, WifiOff } from 'lucide-react'
import api from '../../services/api'

function Chat() {
  const [teams, setTeams] = useState([])
  const [selectedTeam, setSelectedTeam] = useState('')
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)

  const socketRef = useRef(null)
  const selectedTeamRef = useRef('')

  const config = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  }

  // Load teams
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const response = await api.get('/teams', config)
        setTeams(response.data.teams)
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to load teams')
      } finally {
        setLoading(false)
      }
    }

    fetchTeams()
  }, [])

  // Socket connection
  useEffect(() => {
    const socket = io('http://localhost:5000', {
      auth: {
        token: localStorage.getItem('token')
      }
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)

      if (selectedTeamRef.current) {
        socket.emit('joinTeam', selectedTeamRef.current)
      }
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('newMessage', (newMessage) => {
      if (
        newMessage.team === selectedTeamRef.current ||
        newMessage.team?._id === selectedTeamRef.current
      ) {
        setMessages(prev => {
          if (prev.some(msg => msg._id === newMessage._id)) {
            return prev
          }

          return [...prev, newMessage]
        })
      }
    })

    socket.on('chatError', (error) => {
      alert(error)
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [])

  // Select team and load chat history
  useEffect(() => {
    selectedTeamRef.current = selectedTeam
    setMessages([])

    if (!selectedTeam) return

    if (socketRef.current?.connected) {
      socketRef.current.emit('joinTeam', selectedTeam)
    }

    const fetchMessages = async () => {
      try {
        const response = await api.get(`/chat/${selectedTeam}`, config)
        setMessages(response.data.messages)
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to load messages')
      }
    }

    fetchMessages()
  }, [selectedTeam])

  const sendMessage = (e) => {
    e.preventDefault()

    const text = message.trim()

    if (!text || !selectedTeam || !socketRef.current?.connected) {
      return
    }

    socketRef.current.emit('sendMessage', {
      teamId: selectedTeam,
      message: text
    })

    setMessage('')
  }

  const selectedTeamName = teams.find(
    team => team._id === selectedTeam
  )?.name

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading your teams...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">

      {/* Page Heading */}
      <div className="mb-7">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
            <MessageCircle size={25} className="text-blue-700" />
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Team Chat
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Communicate and collaborate with your team members.
            </p>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-white border border-blue-100 rounded-2xl shadow-sm overflow-hidden">

        {/* Chat Header */}
        <div className="p-4 sm:p-5 border-b border-blue-100 bg-blue-50/60">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                <Users size={21} className="text-blue-700" />
              </div>

              <div>
                <h2 className="font-semibold text-gray-800">
                  {selectedTeamName || 'Select Your Team'}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Team communication space
                </p>
              </div>
            </div>

            {/* Connection Status */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold w-fit ${
              connected
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-600 border border-red-200'
            }`}>
              {connected ? <Wifi size={15} /> : <WifiOff size={15} />}
              {connected ? 'Connected' : 'Disconnected'}
            </div>

          </div>

          {/* Team Selector */}
          <div className="mt-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Choose a team
            </label>

            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="w-full bg-white border border-blue-200 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition"
            >
              <option value="">Select a team</option>

              {teams.map(team => (
                <option key={team._id} value={team._id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages Area */}
        <div className="h-[420px] sm:h-[480px] overflow-y-auto p-4 sm:p-6 bg-[#faf9fd]">

          {!selectedTeam ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                <MessageCircle size={35} className="text-blue-500" />
              </div>

              <h3 className="text-lg font-semibold text-gray-700">
                Welcome to Team Chat
              </h3>

              <p className="text-sm text-gray-500 mt-2 max-w-xs">
                Select a team from the dropdown above to start your conversation.
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                <MessageCircle size={30} className="text-blue-500" />
              </div>

              <h3 className="text-base font-semibold text-gray-700">
                No messages yet
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Start the conversation with your team!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map(msg => (
                <div
                  key={msg._id}
                  className="flex gap-3 items-start"
                >
                  <div className="w-10 h-10 shrink-0 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                    {(msg.sender?.fullName || 'S').charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 max-w-[85%] bg-white border border-blue-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <p className="font-semibold text-sm text-blue-700 mb-1">
                      {msg.sender?.fullName || 'Student'}
                    </p>

                    <p className="text-sm text-gray-700 break-words whitespace-pre-wrap">
                      {msg.message}
                    </p>

                    <p className="text-[11px] text-gray-400 mt-2">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleString()
                        : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Message Input */}
        <form
          onSubmit={sendMessage}
          className="p-4 sm:p-5 border-t border-blue-100 bg-white"
        >
          <div className="flex items-center gap-3">

            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                selectedTeam
                  ? 'Write your message here...'
                  : 'Select a team first'
              }
              maxLength={2000}
              disabled={!selectedTeam || !connected}
              className="flex-1 min-w-0 border border-blue-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition disabled:bg-gray-50 disabled:cursor-not-allowed"
            />

            <button
              type="submit"
              disabled={!selectedTeam || !connected || !message.trim()}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 sm:px-6 py-3 rounded-xl font-semibold text-sm hover:bg-blue-700 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              <Send size={17} />
              <span className="hidden sm:inline">Send</span>
            </button>

          </div>

          <p className="text-xs text-gray-400 mt-2">
            Maximum message length: 2000 characters
          </p>
        </form>

      </div>
    </div>
  )
}

export default Chat
