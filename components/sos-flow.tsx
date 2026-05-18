"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  X, 
  MapPin, 
  Share2, 
  Bell, 
  Phone,
  Ambulance,
  Shield,
  User,
  CheckCircle2,
  Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface SOSFlowProps {
  isActive: boolean
  onCancel: () => void
  onComplete: () => void
  location: { lat: number; lng: number } | null
}

type SOSStep = "countdown" | "sending" | "active"

interface StepStatus {
  detecting: "pending" | "loading" | "complete"
  sharing: "pending" | "loading" | "complete"
  alerting: "pending" | "loading" | "complete"
}

function callPhone(number: string) {
  window.location.href = `tel:${number}`
}

export function SOSFlow({ isActive, onCancel, onComplete, location }: SOSFlowProps) {
  const [step, setStep] = useState<SOSStep>("countdown")
  const [countdown, setCountdown] = useState(5)
  const [stepStatus, setStepStatus] = useState<StepStatus>({
    detecting: "pending",
    sharing: "pending",
    alerting: "pending",
  })

  useEffect(() => {
    if (!isActive) {
      setStep("countdown")
      setCountdown(5)
      setStepStatus({
        detecting: "pending",
        sharing: "pending",
        alerting: "pending",
      })
      return
    }

    if (step === "countdown") {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            setStep("sending")
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }

    if (step === "sending") {
      const sequence = async () => {
        setStepStatus((s) => ({ ...s, detecting: "loading" }))
        await new Promise((r) => setTimeout(r, 800))
        setStepStatus((s) => ({ ...s, detecting: "complete", sharing: "loading" }))
        await new Promise((r) => setTimeout(r, 1000))
        setStepStatus((s) => ({ ...s, sharing: "complete", alerting: "loading" }))
        await new Promise((r) => setTimeout(r, 800))
        setStepStatus((s) => ({ ...s, alerting: "complete" }))
        await new Promise((r) => setTimeout(r, 400))
        setStep("active")
        onComplete()
      }
      sequence()
    }
  }, [isActive, step, onComplete])

  if (!isActive) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] overflow-hidden"
      >
        {step === "countdown" && (
          <motion.div
            animate={{
              backgroundColor: ["rgba(255,0,0,0.95)", "rgba(255,255,255,0.95)", "rgba(255,0,0,0.95)"],
            }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute inset-0"
          />
        )}
        
        {step !== "countdown" && (
          <div className="absolute inset-0 bg-emergency/95" />
        )}

        <div className="relative h-full flex flex-col items-center justify-center px-6 text-emergency-foreground">
          {/* Countdown Phase */}
          {step === "countdown" && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center text-center"
            >
              <div className="relative mb-6">
                <svg className="h-36 w-36 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="4"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="283"
                    initial={{ strokeDashoffset: 0 }}
                    animate={{ strokeDashoffset: 283 }}
                    transition={{ duration: 5, ease: "linear" }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.span
                    key={countdown}
                    initial={{ scale: 1.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-6xl font-bold"
                  >
                    {countdown}
                  </motion.span>
                </div>
              </div>
              
              <h2 className="text-xl font-bold mb-1">Sending Alert...</h2>
              <p className="text-sm opacity-80 mb-6">Press cancel to stop</p>
              
              <Button
                variant="outline"
                size="lg"
                onClick={onCancel}
                className="bg-white/20 border-white/30 text-white hover:bg-white/30 hover:text-white"
              >
                <X className="h-5 w-5 mr-2" />
                Cancel
              </Button>
            </motion.div>
          )}

          {/* Sending Phase */}
          {step === "sending" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center text-center w-full max-w-xs"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center mb-6"
              >
                <Loader2 className="h-8 w-8 animate-spin" />
              </motion.div>
              
              <h2 className="text-xl font-bold mb-4">Sending Alert</h2>
              
              <div className="w-full space-y-2">
                <StatusItem
                  icon={MapPin}
                  label="Detecting location"
                  status={stepStatus.detecting}
                />
                <StatusItem
                  icon={Share2}
                  label="Sharing location"
                  status={stepStatus.sharing}
                />
                <StatusItem
                  icon={Bell}
                  label="Alerting services"
                  status={stepStatus.alerting}
                />
              </div>
            </motion.div>
          )}

          {/* Active Phase */}
          {step === "active" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center text-center w-full"
            >
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center mb-4"
              >
                <CheckCircle2 className="h-8 w-8" />
              </motion.div>
              
              <div className="bg-white/10 px-3 py-1 rounded-full mb-3">
                <span className="text-xs font-medium">SOS ACTIVE</span>
              </div>
              
              <h2 className="text-2xl font-bold mb-1">Help is coming</h2>
              <p className="text-xs opacity-80 mb-4">
                Location shared with emergency services
              </p>
              
              {location && (
                <div className="bg-white/10 rounded-xl p-3 w-full max-w-xs mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <div className="text-left">
                      <p className="text-[10px] opacity-70">Your Location</p>
                      <p className="text-xs font-medium">
                        {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Quick call buttons */}
              <div className="grid grid-cols-3 gap-2 w-full max-w-xs mb-4">
                <CallButton icon={Ambulance} label="911" phone="911" />
                <CallButton icon={Shield} label="Police" phone="100" />
                <CallButton icon={User} label="Contact" phone="555-1234" />
              </div>
              
              <Button
                variant="outline"
                size="lg"
                onClick={onCancel}
                className="bg-success border-success text-success-foreground hover:bg-success/90 hover:text-success-foreground"
              >
                I&apos;m Safe Now
              </Button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

function StatusItem({ 
  icon: Icon, 
  label, 
  status 
}: { 
  icon: React.ComponentType<{ className?: string }>
  label: string
  status: "pending" | "loading" | "complete"
}) {
  return (
    <div className="flex items-center gap-3 bg-white/10 rounded-lg p-3">
      <div className={cn(
        "h-8 w-8 rounded-full flex items-center justify-center",
        status === "complete" ? "bg-success" : "bg-white/20"
      )}>
        {status === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : status === "complete" ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Icon className="h-4 w-4 opacity-50" />
        )}
      </div>
      <span className={cn(
        "text-sm",
        status === "pending" && "opacity-50"
      )}>
        {label}
      </span>
    </div>
  )
}

function CallButton({ 
  icon: Icon, 
  label,
  phone
}: { 
  icon: React.ComponentType<{ className?: string }>
  label: string
  phone: string
}) {
  return (
    <button 
      onClick={() => callPhone(phone)}
      className="flex flex-col items-center gap-1.5 p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors"
    >
      <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
        <Icon className="h-5 w-5" />
      </div>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  )
}
