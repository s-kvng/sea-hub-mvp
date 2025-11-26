"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { ComponentProps } from "react"
import { useConversation } from "@elevenlabs/react"
import {
  AudioLinesIcon,
  CheckIcon,
  CopyIcon,
  PhoneOffIcon,
  SendIcon,
  ArrowLeft,
  ShieldCheck,
  Sparkles
} from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ui/conversation"
import { Input } from "@/components/ui/input"
import { Message, MessageContent } from "@/components/ui/message"
import { Orb } from "@/components/ui/orb"
import { Response } from "@/components/ui/response"
import { ShimmeringText } from "@/components/ui/shimmering-text"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Persona Configuration
const PERSONAS = {
  lydia: {
    name: "Lydia",
    role: "The Educator",
    theme: "purple",
    gradient: "from-purple-500 to-teal-400",
    lightBg: "bg-purple-50",
    primaryColor: "text-purple-600",
    borderColor: "border-purple-200",
    firstMessage: "Hello! I'm Lydia. I'm here to answer your questions about health and safety. Everything stays between us.",
  },
  kobby: {
    name: "Kobby",
    role: "The Big Brother",
    theme: "orange",
    gradient: "from-orange-500 to-blue-500",
    lightBg: "bg-orange-50",
    primaryColor: "text-orange-600",
    borderColor: "border-orange-200",
    firstMessage: "Yo! Kobby here. Let's talk about whatever's on your mind. No judgment, just vibes.",
  },
}

type SystemMessageType = "initial" | "connecting" | "connected" | "error"

interface ChatMessage {
  role: "user" | "assistant"
  content: string
  timestamp?: Date
  type?: SystemMessageType
}

const DEFAULT_AGENT = {
  personaId: "lydia",
  agentId: process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID!,
  name: "Lydia",
}

const KOBBY_AGENT = {
  personaId: "kobby",
  agentId: process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID_2!,
  name: "Kobby",
}



type ChatActionsProps = ComponentProps<"div">

const ChatActions = ({ className, children, ...props }: ChatActionsProps) => (
  <div className={cn("flex items-center gap-1", className)} {...props}>
    {children}
  </div>
)

type ChatActionProps = ComponentProps<typeof Button> & {
  tooltip?: string
  label?: string
}

const ChatAction = ({
  tooltip,
  children,
  label,
  className,
  variant = "ghost",
  size = "sm",
  ...props
}: ChatActionProps) => {
  const button = (
    <Button
      className={cn(
        "text-muted-foreground hover:text-foreground relative size-9 p-1.5",
        className
      )}
      size={size}
      type="button"
      variant={variant}
      {...props}
    >
      {children}
      <span className="sr-only">{label || tooltip}</span>
    </Button>
  )

  if (tooltip) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent>
            <p>{tooltip}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return button
}

export default function Page() {
  const params = useParams()
  const personaId = (params.id as string) || "lydia"
  const persona = PERSONAS[personaId as keyof typeof PERSONAS] || PERSONAS.lydia

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [agentState, setAgentState] = useState<
    "disconnected" | "connecting" | "connected" | "disconnecting" | null
  >("disconnected")
  const [textInput, setTextInput] = useState("")
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const isTextOnlyModeRef = useRef<boolean>(true)

  const conversation = useConversation({
    onConnect: () => {
      if (!isTextOnlyModeRef.current) {
        setMessages([])
      }
    },
    onDisconnect: () => {
      if (!isTextOnlyModeRef.current) {
        setMessages([])
      }
    },
    onMessage: (message) => {
      if (message.message) {
        const newMessage: ChatMessage = {
          role: message.source === "user" ? "user" : "assistant",
          content: message.message,
        }
        setMessages((prev) => [...prev, newMessage])
      }
    },
    onError: (error) => {
      console.error("Error:", error)
      setAgentState("disconnected")
    },
  })

  const getMicStream = useCallback(async () => {
    if (mediaStreamRef.current) return mediaStreamRef.current

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      setErrorMessage(null)
      return stream
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setErrorMessage("Please enable microphone permissions in your browser.")
      }
      throw error
    }
  }, [])

  const startConversation = useCallback(
    async (
      textOnly: boolean = true,
      skipConnectingMessage: boolean = false
    ) => {
      try {
        isTextOnlyModeRef.current = textOnly

        if (!skipConnectingMessage) {
          setMessages([])
        }

        if (!textOnly) {
          await getMicStream()
        }

        await conversation.startSession({
          agentId: personaId === "lydia" ? DEFAULT_AGENT.agentId : KOBBY_AGENT.agentId,
          connectionType: textOnly ? "websocket" : "webrtc",
          overrides: {
            conversation: {
              textOnly: textOnly,
            },
          },
          onStatusChange: (status) => setAgentState(status.status),
        })
      } catch (error) {
        console.error(error)
        setAgentState("disconnected")
        setMessages([])
      }
    },
    [conversation, getMicStream, persona.firstMessage]
  )

  const handleCall = useCallback(async () => {
    if (agentState === "disconnected" || agentState === null) {
      setAgentState("connecting")
      try {
        await startConversation(false)
      } catch {
        setAgentState("disconnected")
      }
    } else if (agentState === "connected") {
      conversation.endSession()
      setAgentState("disconnected")

      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop())
        mediaStreamRef.current = null
      }
    }
  }, [agentState, conversation, startConversation])

  const handleTextInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setTextInput(e.target.value)
    },
    []
  )

  const handleSendText = useCallback(async () => {
    if (!textInput.trim()) return

    const messageToSend = textInput

    if (agentState === "disconnected" || agentState === null) {
      const userMessage: ChatMessage = {
        role: "user",
        content: messageToSend,
      }
      setTextInput("")
      setAgentState("connecting")

      try {
        await startConversation(true, true)
        setMessages([userMessage])
        conversation.sendUserMessage(messageToSend)
      } catch (error) {
        console.error("Failed to start conversation:", error)
      }
    } else if (agentState === "connected") {
      const newMessage: ChatMessage = {
        role: "user",
        content: messageToSend,
      }
      setMessages((prev) => [...prev, newMessage])
      setTextInput("")

      conversation.sendUserMessage(messageToSend)
    }
  }, [textInput, agentState, conversation, startConversation])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        handleSendText()
      }
    },
    [handleSendText]
  )

  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  const isCallActive = agentState === "connected"
  const isTransitioning =
    agentState === "connecting" || agentState === "disconnecting"

  const getInputVolume = useCallback(() => {
    const rawValue = conversation.getInputVolume?.() ?? 0
    return Math.min(1.0, Math.pow(rawValue, 0.5) * 2.5)
  }, [conversation])

  const getOutputVolume = useCallback(() => {
    const rawValue = conversation.getOutputVolume?.() ?? 0
    return Math.min(1.0, Math.pow(rawValue, 0.5) * 2.5)
  }, [conversation])

  return (
    <div className={cn("min-h-screen flex flex-col items-center justify-center p-4", persona.lightBg)}>
      
      {/* Header / Nav */}
      <div className="w-full max-w-3xl flex items-center justify-between mb-6">
        <Link href="/personas">
          <Button variant="ghost" className="gap-2 hover:bg-white/50">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/60 backdrop-blur-sm rounded-full border border-zinc-200">
          <ShieldCheck className="w-4 h-4 text-green-600" />
          <span className="text-xs font-medium text-zinc-600">Anonymous Mode Active</span>
        </div>
      </div>

      <Card
        className={cn(
          "mx-auto flex h-[600px] w-full max-w-3xl flex-col gap-0 overflow-hidden shadow-xl border-0 ring-1 ring-black/5",
          "bg-white/90 backdrop-blur-xl"
        )}
      >
        <CardHeader className="flex shrink-0 flex-row items-center justify-between pb-4 border-b border-zinc-100">
          <div className="flex items-center gap-4">
            <div className={cn("ring-2 relative size-12 overflow-hidden rounded-full p-0.5", persona.borderColor)}>
              <div className={cn("w-full h-full rounded-full flex items-center justify-center text-white", `bg-gradient-to-br ${persona.gradient}`)}>
                 {/* Simple Avatar Placeholder or Orb */}
                 <Orb
                  className="h-full w-full"
                  volumeMode="manual"
                  getInputVolume={getInputVolume}
                  getOutputVolume={getOutputVolume}
                />
              </div>
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <p className="text-base font-bold text-zinc-900">
                  {persona.name}
                </p>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 font-medium">
                  {persona.role}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {errorMessage ? (
                  <p className="text-destructive text-xs">{errorMessage}</p>
                ) : agentState === "disconnected" || agentState === null ? (
                  <p className="text-muted-foreground text-xs flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Tap mic to speak
                  </p>
                ) : agentState === "connected" ? (
                  <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Listening...
                  </p>
                ) : isTransitioning ? (
                  <ShimmeringText
                    text={agentState}
                    className="text-xs capitalize"
                  />
                ) : null}
              </div>
            </div>
          </div>
          <div
            className={cn(
              "flex h-3 w-3 rounded-full transition-all duration-300",
              agentState === "connected" &&
                "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]",
              isTransitioning && "animate-pulse bg-zinc-200",
              agentState === "disconnected" && "bg-zinc-200"
            )}
          />
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0 bg-zinc-50/50">
          <Conversation className="h-full">
            <ConversationContent className="flex min-w-0 flex-col gap-4 p-6 pb-2">
              {messages.length === 0 ? (
                <ConversationEmptyState
                  icon={
                    <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mb-4 opacity-20", `bg-gradient-to-br ${persona.gradient}`)}>
                       <Sparkles className="w-8 h-8 text-white" />
                    </div>
                  }
                  title={
                    agentState === "connecting" ? (
                      <ShimmeringText text="Connecting..." />
                    ) : agentState === "connected" ? (
                      <ShimmeringText text="Say hello!" />
                    ) : (
                      `Start chatting with ${persona.name}`
                    )
                  }
                  description={
                    agentState === "connecting"
                      ? "Establishing secure connection..."
                      : agentState === "connected"
                        ? "I'm listening. Go ahead."
                        : "Type a message below or tap the microphone to start a voice call."
                  }
                />
              ) : (
                messages.map((message, index) => {
                  const isUser = message.role === "user"
                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={index} 
                      className={cn("flex w-full flex-col gap-1", isUser ? "items-end" : "items-start")}
                    >
                      <div className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm",
                        isUser 
                          ? "bg-zinc-900 text-white rounded-br-none" 
                          : "bg-white border border-zinc-100 text-zinc-800 rounded-bl-none"
                      )}>
                        <Response className="w-auto [overflow-wrap:anywhere] whitespace-pre-wrap">
                          {message.content}
                        </Response>
                      </div>
                      
                      {message.role === "assistant" && (
                        <ChatActions className="ml-2">
                          <ChatAction
                            size="sm"
                            tooltip={copiedIndex === index ? "Copied!" : "Copy"}
                            onClick={() => {
                              navigator.clipboard.writeText(message.content)
                              setCopiedIndex(index)
                              setTimeout(() => setCopiedIndex(null), 2000)
                            }}
                          >
                            {copiedIndex === index ? (
                              <CheckIcon className="size-3" />
                            ) : (
                              <CopyIcon className="size-3" />
                            )}
                          </ChatAction>
                        </ChatActions>
                      )}
                    </motion.div>
                  )
                })
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        </CardContent>
        <CardFooter className="shrink-0 border-t bg-white p-4">
          <div className="flex w-full items-center gap-3">
            <div className="flex flex-1 items-center gap-2 bg-zinc-50 rounded-full px-2 border border-zinc-200 focus-within:border-zinc-400 focus-within:ring-1 focus-within:ring-zinc-200 transition-all">
              <Input
                value={textInput}
                onChange={handleTextInputChange}
                onKeyDown={handleKeyDown}
                placeholder={`Message ${persona.name}...`}
                className="h-12 border-none bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-4"
                disabled={isTransitioning}
              />
              <Button
                onClick={handleSendText}
                size="icon"
                variant="ghost"
                className="rounded-full hover:bg-zinc-200"
                disabled={!textInput.trim() || isTransitioning}
              >
                <SendIcon className="size-5 text-zinc-500" />
                <span className="sr-only">Send message</span>
              </Button>
            </div>

            <div className="h-8 w-px bg-zinc-200 mx-1" />

            {!isCallActive && (
              <Button
                onClick={handleCall}
                size="icon"
                className={cn(
                  "relative shrink-0 rounded-full h-12 w-12 shadow-md transition-all hover:scale-105",
                  `bg-gradient-to-br ${persona.gradient} text-white border-none`
                )}
                disabled={isTransitioning}
              >
                <AudioLinesIcon className="size-6" />
                <span className="sr-only">Start voice call</span>
              </Button>
            )}
            {isCallActive && (
              <Button
                onClick={handleCall}
                size="icon"
                variant="destructive"
                className={cn("relative shrink-0 rounded-full h-12 w-12 shadow-md hover:scale-105 animate-pulse")}
                disabled={isTransitioning}
              >
                <PhoneOffIcon className="size-6" />
                <span className="sr-only">End call</span>
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
