"use client"

import { motion } from "motion/react"
import Link from "next/link"
import { ArrowRight, MessageCircleHeart, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FFFBF0] text-zinc-900 overflow-hidden relative selection:bg-yellow-200">
      {/* Background Decor - Abstract Ghanaian/African Shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top Right - Sun/Energy */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-20 -right-20 w-64 h-64 bg-yellow-400 rounded-full blur-3xl opacity-20" 
        />
        
        {/* Bottom Left - Earth/Grounding */}
        <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-orange-500 rounded-full blur-3xl opacity-10" />
        
        {/* Floating Shapes */}
        <motion.div 
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-10 w-12 h-12 border-4 border-red-400 rounded-full opacity-30"
        />
        <motion.div 
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-1/3 right-10 w-16 h-16 bg-green-400 rounded-lg rotate-12 opacity-20"
        />
      </div>

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto space-y-8"
        >
          {/* Badge */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 backdrop-blur-sm border border-zinc-200 shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-sm font-medium text-zinc-600">Your Safe Space for Real Talk</span>
          </motion.div>

          {/* Main Headline */}
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-zinc-900">
            <span className="block mb-2">Ask freely.</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-red-500 to-purple-600">
              No judgment.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="max-w-2xl mx-auto text-xl text-zinc-600 leading-relaxed">
            Get accurate, confidential advice on relationships, health, and growing up. 
            Chat with <span className="font-semibold text-purple-600">Lydia</span> or <span className="font-semibold text-orange-500">Kobby</span> — your personal guides.
          </p>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8"
          >
            <Link href="/personas">
              <Button 
                size="lg" 
                className="h-14 px-8 text-lg rounded-full bg-zinc-900 text-white hover:bg-zinc-800 hover:scale-105 transition-all duration-300 shadow-xl shadow-zinc-900/10 group"
              >
                Choose Your Guide
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            
            <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-purple-100 border-2 border-white flex items-center justify-center text-xs">L</div>
                <div className="w-8 h-8 rounded-full bg-orange-100 border-2 border-white flex items-center justify-center text-xs">K</div>
              </div>
              <span>Always anonymous</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Footer / Trust Indicators */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="absolute bottom-8 left-0 right-0 flex justify-center gap-8 text-zinc-400 text-sm"
        >
          <div className="flex items-center gap-2">
            <MessageCircleHeart className="w-4 h-4" />
            <span>Voice & Text Enabled</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Online 24/7</span>
          </div>
        </motion.div>

      </main>
    </div>
  );
}
