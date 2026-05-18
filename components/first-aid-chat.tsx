"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ArrowLeft, 
  Mic, 
  Send, 
  WifiOff,
  Bot,
  User
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface FirstAidChatProps {
  onBack: () => void
  isOnline: boolean
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const quickActions = [
  { label: "Bleeding", query: "How do I stop severe bleeding?" },
  { label: "Burns", query: "What should I do for a burn?" },
  { label: "CPR", query: "How do I perform CPR?" },
  { label: "Choking", query: "What to do if someone is choking?" },
]

const aiResponses: Record<string, string> = {
  "bleeding": `**Stop Severe Bleeding:**

1. Apply direct pressure with clean cloth
2. Elevate injured area above heart
3. Add more layers if blood soaks through
4. Call 911 if bleeding won't stop`,
  
  "burn": `**Burn First Aid:**

1. Cool with running water 10-20 min
2. Remove jewelry unless stuck
3. Cover loosely with clean bandage
4. Seek help for severe burns`,

  "cpr": `**CPR Steps (Adult):**

1. Check responsiveness - tap & shout
2. Call 911 immediately
3. Push hard & fast center of chest
4. 100-120 compressions per minute`,

  "chok": `**Choking Response:**

1. Ask "Are you choking?"
2. Stand behind, wrap arms around
3. Make fist above navel
4. Quick upward thrusts until clear`,

  "default": `I can help with first aid guidance. Select a quick action above or describe your emergency.`
}

function getAIResponse(query: string): string {
  const lowerQuery = query.toLowerCase()
  if (lowerQuery.includes("bleed")) return aiResponses.bleeding
  if (lowerQuery.includes("burn")) return aiResponses.burn
  if (lowerQuery.includes("cpr")) return aiResponses.cpr
  if (lowerQuery.includes("chok")) return aiResponses.chok
  return aiResponses.default
}

export function FirstAidChat({ onBack, isOnline }: FirstAidChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I'm your AI First Aid assistant. Describe your emergency or select a quick action below.",
      timestamp: new Date(),
    }
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (query?: string) => {
    const text = query || input
    if (!text.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    await new Promise(r => setTimeout(r, 1000))

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: getAIResponse(text),
      timestamp: new Date(),
    }

    setIsTyping(false)
    setMessages(prev => [...prev, aiMessage])
  }

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] bg-background overflow-hidden">
      {/* Header */}
      <div className="bg-background border-b border-border px-4 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="h-9 w-9 rounded-full"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="h-9 w-9 rounded-full bg-emerald-500 flex items-center justify-center">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-base font-semibold text-foreground">AI First Aid</h1>
            <p className="text-xs text-muted-foreground">
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
          {!isOnline && (
            <div className="flex items-center gap-1 px-2 py-1 bg-warning/10 text-warning rounded-full text-xs">
              <WifiOff className="h-3 w-3" />
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions - always visible at top */}
      <div className="px-4 py-2 border-b border-border bg-muted/30 shrink-0">
        <div className="flex gap-2 overflow-x-auto">
          {quickActions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              size="sm"
              onClick={() => handleSend(action.query)}
              className="text-xs h-7 rounded-full whitespace-nowrap shrink-0"
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-2",
                message.role === "user" && "flex-row-reverse"
              )}
            >
              <div className={cn(
                "h-7 w-7 rounded-full flex items-center justify-center shrink-0",
                message.role === "assistant" 
                  ? "bg-emerald-500" 
                  : "bg-primary"
              )}>
                {message.role === "assistant" ? (
                  <Bot className="h-3.5 w-3.5 text-white" />
                ) : (
                  <User className="h-3.5 w-3.5 text-primary-foreground" />
                )}
              </div>
              <div className={cn(
                "max-w-[75%] rounded-2xl px-3 py-2",
                message.role === "assistant"
                  ? "bg-card border border-border"
                  : "bg-primary text-primary-foreground"
              )}>
                <p className={cn(
                  "text-xs whitespace-pre-wrap leading-relaxed",
                  message.role === "assistant" && "text-foreground"
                )}>
                  {message.content}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-2"
          >
            <div className="h-7 w-7 rounded-full bg-emerald-500 flex items-center justify-center">
              <Bot className="h-3.5 w-3.5 text-white" />
            </div>
            <div className="bg-card border border-border rounded-2xl px-3 py-2">
              <div className="flex gap-1">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                  className="h-1.5 w-1.5 bg-muted-foreground rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                  className="h-1.5 w-1.5 bg-muted-foreground rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                  className="h-1.5 w-1.5 bg-muted-foreground rounded-full"
                />
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 pb-24 border-t border-border bg-background shrink-0">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full shrink-0 text-muted-foreground"
          >
            <Mic className="h-4 w-4" />
          </Button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Describe injury..."
            className="h-9 rounded-full bg-muted border-0 text-sm"
          />
          <Button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            size="icon"
            className="h-9 w-9 rounded-full bg-emerald-500 hover:bg-emerald-600 shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
