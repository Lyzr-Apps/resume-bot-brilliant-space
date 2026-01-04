'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Send, Loader2, MessageCircle, Sparkles } from 'lucide-react'

// Types
interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  sources?: string[]
  confidence?: number
  suggestions?: string[]
  isStreaming?: boolean
}

interface AgentResponse {
  status: 'success' | 'error'
  result: {
    response?: string
    message?: string
    action_taken?: string
    data?: Record<string, unknown>
    suggestions?: string[]
  }
  metadata?: {
    agent_name: string
    timestamp: string
  }
}

const AGENT_ID = '695af9606363be71980ed687'
const SUGGESTED_QUESTIONS = [
  'What are your main technical skills?',
  'Tell me about your professional experience',
  'What projects have you worked on?',
  'What is your educational background?',
  'What are your key strengths?',
]

// ============================================================================
// Header Component
// ============================================================================
function Header() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
          <MessageCircle className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Resume Chatbot</h1>
          <p className="text-xs text-gray-500">Ask me anything about my background</p>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Welcome Card Component
// ============================================================================
function WelcomeCard({
  onSuggestedQuestion,
}: {
  onSuggestedQuestion: (question: string) => void
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center mb-6">
        <Sparkles className="w-8 h-8 text-blue-600" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-3 text-center">
        Welcome to Resume Chatbot
      </h2>
      <p className="text-gray-600 text-center mb-8 max-w-md">
        Ask me anything about my professional background, skills, experience, and projects
      </p>

      <div className="w-full max-w-md space-y-3">
        <p className="text-sm font-medium text-gray-700 text-center">Suggested questions:</p>
        <div className="space-y-2">
          {SUGGESTED_QUESTIONS.map((question) => (
            <button
              key={question}
              onClick={() => onSuggestedQuestion(question)}
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg transition-colors text-sm text-gray-700 hover:text-blue-700"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Typing Indicator Component
// ============================================================================
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
        <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
      </div>
      <div className="bg-blue-100 rounded-lg rounded-bl-none px-4 py-3">
        <div className="flex gap-1">
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" />
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-100" />
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-200" />
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Message Bubble Component
// ============================================================================
function ChatBubble({ message }: { message: Message }) {
  const isUser = message.type === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-xs lg:max-w-2xl px-4 py-3 rounded-lg ${
          isUser
            ? 'bg-gray-200 text-gray-900 rounded-br-none'
            : 'bg-blue-100 text-gray-900 rounded-bl-none'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
          {message.content}
        </p>

        {message.suggestions && message.suggestions.length > 0 && (
          <div className="mt-3 pt-3 border-t border-blue-200">
            <p className="text-xs font-medium text-gray-600 mb-2">Related topics:</p>
            <div className="flex flex-wrap gap-2">
              {message.suggestions.map((suggestion, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-blue-200 text-blue-900 px-2 py-1 rounded"
                >
                  {suggestion}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-2 text-xs text-gray-500">
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Chat Container Component
// ============================================================================
function ChatContainer({
  messages,
  isLoading,
}: {
  messages: Message[]
  isLoading: boolean
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  return (
    <div className="flex-1 overflow-y-auto pt-24 pb-24 px-4">
      <div className="max-w-4xl mx-auto">
        {messages.length === 0 ? (
          <WelcomeCard onSuggestedQuestion={() => {}} />
        ) : (
          <div className="space-y-4 py-8">
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}
            {isLoading && <TypingIndicator />}
          </div>
        )}
      </div>
      <div ref={messagesEndRef} />
    </div>
  )
}

// ============================================================================
// Input Area Component
// ============================================================================
function InputArea({
  onSendMessage,
  isLoading,
}: {
  onSendMessage: (message: string) => void
  isLoading: boolean
}) {
  const [input, setInput] = useState('')

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about my experience, skills, projects..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            size="lg"
            className="px-6 bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Main Page Component
// ============================================================================
export default function ResumeChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)

  const handleSendMessage = async (userMessage: string) => {
    if (!userMessage.trim()) return

    // Add user message to chat
    const userMsg: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: userMessage,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)
    setHasStarted(true)

    try {
      // Call the agent API
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          agent_id: AGENT_ID,
        }),
      })

      const data = await response.json()

      // Handle the response
      let botContent = ''
      let suggestions: string[] = []

      if (data.success) {
        // Response is already parsed by the API
        const agentResponse = data.response as AgentResponse

        if (agentResponse.status === 'success') {
          // Extract the message content from the agent response
          botContent =
            agentResponse.result?.response ||
            agentResponse.result?.message ||
            'I received your message but could not generate a response.'

          // Get suggestions if available
          suggestions =
            agentResponse.result?.suggestions ||
            (agentResponse.result?.data as any)?.related_topics ||
            []
        } else {
          botContent = 'Sorry, I encountered an error processing your request.'
        }
      } else if (data.raw_response) {
        // Fallback to raw response if parsing failed
        botContent = data.raw_response
      } else {
        botContent = 'Sorry, I encountered an error processing your request.'
      }

      // Add bot message to chat
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: botContent,
        timestamp: new Date(),
        suggestions: suggestions.length > 0 ? suggestions : undefined,
      }

      setMessages((prev) => [...prev, botMsg])
    } catch (error) {
      console.error('Error:', error)
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        type: 'bot',
        content:
          'Sorry, I encountered a network error. Please try again later.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header />

      {messages.length === 0 && !hasStarted ? (
        <div className="flex-1 overflow-y-auto pt-24">
          <WelcomeCard onSuggestedQuestion={handleSuggestedQuestion} />
        </div>
      ) : (
        <ChatContainer messages={messages} isLoading={isLoading} />
      )}

      <InputArea onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  )
}
