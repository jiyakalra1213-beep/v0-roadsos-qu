"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  ArrowLeft, 
  Bell, 
  Shield, 
  Volume2, 
  Smartphone,
  Car,
  Moon,
  Globe,
  Info,
  ChevronRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface SettingsScreenProps {
  onBack: () => void
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] bg-background overflow-hidden">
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
          <div>
            <h1 className="text-base font-semibold text-foreground">Settings</h1>
            <p className="text-xs text-muted-foreground">App preferences</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* SOS Settings */}
        <Card className="p-3 space-y-3">
          <p className="text-xs font-medium text-foreground flex items-center gap-2">
            <Shield className="h-4 w-4 text-emergency" />
            SOS Activation
          </p>
          <FeatureToggle
            label="Button Press"
            description="Hold 1 second"
            defaultEnabled={true}
          />
          <FeatureToggle
            label="Voice Command"
            description="Say &quot;Help&quot;"
            defaultEnabled={false}
          />
          <FeatureToggle
            label="Volume Button"
            description="Press 3 times"
            defaultEnabled={true}
          />
          <FeatureToggle
            label="Crash Detection"
            description="Auto-detect accidents"
            defaultEnabled={true}
          />
        </Card>

        {/* Notifications */}
        <Card className="p-3 space-y-3">
          <p className="text-xs font-medium text-foreground flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            Notifications
          </p>
          <FeatureToggle
            label="Emergency Alerts"
            description="Nearby emergencies"
            defaultEnabled={true}
          />
          <FeatureToggle
            label="Service Updates"
            description="New features & tips"
            defaultEnabled={false}
          />
        </Card>

        {/* General */}
        <Card className="p-3 space-y-3">
          <p className="text-xs font-medium text-foreground flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-primary" />
            General
          </p>
          <FeatureToggle
            label="Dark Mode"
            description="Use dark theme"
            defaultEnabled={false}
          />
          <FeatureToggle
            label="Sound Effects"
            description="Button & alert sounds"
            defaultEnabled={true}
          />
          <FeatureToggle
            label="Vibration"
            description="Haptic feedback"
            defaultEnabled={true}
          />
        </Card>

        {/* About */}
        <Card className="p-3">
          <button className="w-full flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <Info className="h-4 w-4 text-muted-foreground" />
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">About RoadSOS</p>
                <p className="text-xs text-muted-foreground">Version 1.0.0</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </Card>
      </div>
    </div>
  )
}

function FeatureToggle({
  label,
  description,
  defaultEnabled
}: {
  label: string
  description: string
  defaultEnabled: boolean
}) {
  const [isEnabled, setIsEnabled] = useState(defaultEnabled)
  
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        onClick={() => setIsEnabled(!isEnabled)}
        className={cn(
          "w-10 h-5 rounded-full transition-colors relative",
          isEnabled ? "bg-primary" : "bg-muted"
        )}
      >
        <div className={cn(
          "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
          isEnabled ? "translate-x-5 left-0" : "left-0.5"
        )} />
      </button>
    </div>
  )
}
