"use client"

import { motion } from "motion/react"
import Link from "next/link"
import { ArrowLeft, BookOpen, Heart, MessageCircle, Sparkles, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const personas = [
  {
    id: "lydia",
    name: "Lydia",
    role: "The Educator",
    description: "Calm, factual, and judgment-free. Ask me about health, body changes, and staying safe.",
    color: "bg-purple-600",
    gradient: "from-purple-500 to-teal-400",
    bgAccent: "bg-purple-50",
    textColor: "text-purple-900",
    icon: BookOpen,
    secondaryIcon: Heart,
    voiceLine: "Hi! I'm Lydia. This is a safe space to ask anything.",
  },
  {
    id: "kobby",
    name: "Kobby",
    role: "The Big Brother",
    description: "Witty, chill, and real. Let's talk about relationships, confidence, and life.",
    color: "bg-orange-500",
    gradient: "from-orange-500 to-blue-500",
    bgAccent: "bg-orange-50",
    textColor: "text-orange-900",
    icon: Zap,
    secondaryIcon: MessageCircle,
    voiceLine: "Yo! It's Kobby. No stress, just vibes and real talk.",
  },
]

export default function PersonasPage() {
  return (
    <div className="min-h-screen bg-zinc-50 relative overflow-hidden">
      {/* Navigation */}
      <div className="absolute top-6 left-6 z-20">
        <Link href="/">
          <Button variant="ghost" className="gap-2 hover:bg-white/50">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
      </div>

      <main className="container mx-auto px-4 py-20 min-h-screen flex flex-col justify-center">
        <div className="text-center mb-12 space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-bold text-zinc-900"
          >
            Who do you want to talk to?
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-500 text-lg"
          >
            Choose your guide for today.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full">
          {personas.map((persona, index) => (
            <Link key={persona.id} href={`/voice-chat/${persona.id}`} className="group relative">
              <motion.div
                initial={{ opacity: 0, x: index === 0 ? -50 : 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.2 + 0.3 }}
                whileHover={{ scale: 1.02 }}
                className={cn(
                  "h-full p-8 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden",
                  "hover:shadow-2xl hover:shadow-zinc-200/50 bg-white",
                  persona.id === "lydia" ? "hover:border-purple-200" : "hover:border-orange-200",
                  "border-zinc-100"
                )}
              >
                {/* Background Gradient Blob */}
                <div 
                  className={cn(
                    "absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-10 blur-3xl transition-opacity group-hover:opacity-20",
                    `bg-gradient-to-br ${persona.gradient}`
                  )} 
                />

                <div className="relative z-10 flex flex-col h-full items-center text-center space-y-6">
                  {/* Avatar Circle */}
                  <div className={cn(
                    "w-32 h-32 rounded-full flex items-center justify-center shadow-lg mb-4 relative",
                    `bg-gradient-to-br ${persona.gradient}`
                  )}>
                    <persona.icon className="w-12 h-12 text-white" />
                    
                    {/* Floating Secondary Icon */}
                    <motion.div 
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -top-2 -right-2 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm"
                    >
                      <persona.secondaryIcon className={cn("w-5 h-5", persona.textColor)} />
                    </motion.div>
                  </div>

                  {/* Text Content */}
                  <div className="space-y-2">
                    <h2 className={cn("text-3xl font-bold", persona.textColor)}>{persona.name}</h2>
                    <p className="text-sm font-medium uppercase tracking-wider text-zinc-400">{persona.role}</p>
                  </div>

                  <p className="text-zinc-600 leading-relaxed max-w-sm">
                    {persona.description}
                  </p>

                  {/* Speech Bubble (Visible on Hover) */}
                  <div className="h-16 flex items-center justify-center w-full">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileHover={{ opacity: 1, scale: 1 }}
                      className={cn(
                        "px-4 py-2 rounded-xl text-sm font-medium shadow-sm",
                        persona.bgAccent,
                        persona.textColor
                      )}
                    >
                      "{persona.voiceLine}"
                    </motion.div>
                  </div>

                  <Button 
                    className={cn(
                      "w-full mt-auto rounded-full h-12 text-lg font-medium transition-transform group-hover:scale-105",
                      persona.color,
                      "hover:opacity-90 text-white border-none"
                    )}
                  >
                    Chat with {persona.name}
                  </Button>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
