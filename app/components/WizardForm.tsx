
"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ArrowLeft, ArrowRight, Wand2, Palette, Settings, Rocket } from "lucide-react";
import type { DeploymentConfig, Template } from "../lib/types";

interface WizardFormProps {
  templates: Template[];
  onComplete: (config: DeploymentConfig) => void;
  onBack: () => void;
}

export function WizardForm({ templates, onComplete, onBack }: WizardFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [config, setConfig] = useState<DeploymentConfig>({
    appName: "",
    templateType: "",
    features: [],
    customization: {
      theme: "modern",
      colors: {
        primary: "#3b82f6",
        accent: "#8b5cf6",
        background: "#ffffff"
      },
      layout: "clean"
    },
    integrations: {
      farcaster: false,
      notifications: false
    }
  });

  const steps = [
    {
      id: "template",
      title: "Choose Template",
      description: "Select a base template for your mini-app",
      icon: Wand2
    },
    {
      id: "customize",
      title: "Customize",
      description: "Configure your app's appearance and features",
      icon: Palette
    },
    {
      id: "features",
      title: "Features",
      description: "Select additional features and integrations",
      icon: Settings
    },
    {
      id: "deploy",
      title: "Deploy",
      description: "Review and deploy your mini-app",
      icon: Rocket
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(config);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const renderStep = () => {
    switch (steps[currentStep].id) {
      case "template":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-h3 mb-4">Select a Template</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((template) => (
                  <Card 
                    key={template.id}
                    className={`cursor-pointer transition-all duration-150 hover:shadow-lg ${
                      config.templateType === template.id ? 'ring-2 ring-accent' : ''
                    }`}
                    onClick={() => setConfig(prev => ({ ...prev, templateType: template.id }))}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {template.features.slice(0, 3).map((feature) => (
                          <span key={feature} className="px-2 py-1 bg-muted rounded-md text-sm">
                            {feature}
                          </span>
                        ))}
                      </div>
                      <div className="flex justify-between items-center text-sm text-muted-foreground">
                        <span>{template.complexity}</span>
                        <span>{template.creditsRequired} credits</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        );

      case "customize":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-h3 mb-4">Customize Your App</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">App Name</label>
                  <Input
                    value={config.appName}
                    onChange={(e) => setConfig(prev => ({ ...prev, appName: e.target.value }))}
                    placeholder="My Awesome Mini App"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Theme</label>
                  <div className="grid grid-cols-3 gap-3">
                    {["modern", "classic", "minimal"].map((theme) => (
                      <Card
                        key={theme}
                        className={`cursor-pointer p-4 text-center transition-all duration-150 ${
                          config.customization.theme === theme ? 'ring-2 ring-accent' : ''
                        }`}
                        onClick={() => setConfig(prev => ({
                          ...prev,
                          customization: { ...prev.customization, theme }
                        }))}
                      >
                        <div className="capitalize font-medium">{theme}</div>
                      </Card>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Primary Color</label>
                  <div className="flex gap-3">
                    {["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"].map((color) => (
                      <div
                        key={color}
                        className={`w-10 h-10 rounded-full cursor-pointer border-2 transition-all duration-150 ${
                          config.customization.colors.primary === color ? 'border-foreground' : 'border-border'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setConfig(prev => ({
                          ...prev,
                          customization: {
                            ...prev.customization,
                            colors: { ...prev.customization.colors, primary: color }
                          }
                        }))}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "features":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-h3 mb-4">Select Features</h3>
              <div className="space-y-4">
                <Card className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Farcaster Integration</h4>
                      <p className="text-sm text-muted-foreground">Share updates to Farcaster social network</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.integrations.farcaster}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        integrations: { ...prev.integrations, farcaster: e.target.checked }
                      }))}
                      className="w-4 h-4 text-accent bg-background border-border rounded focus:ring-accent"
                    />
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Push Notifications</h4>
                      <p className="text-sm text-muted-foreground">Send notifications to users</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.integrations.notifications}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        integrations: { ...prev.integrations, notifications: e.target.checked }
                      }))}
                      className="w-4 h-4 text-accent bg-background border-border rounded focus:ring-accent"
                    />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        );

      case "deploy":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-h3 mb-4">Ready to Deploy</h3>
              <Card className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="font-medium">App Name:</span>
                    <span>{config.appName || "Untitled App"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Template:</span>
                    <span>{templates.find(t => t.id === config.templateType)?.name || "None"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Theme:</span>
                    <span className="capitalize">{config.customization.theme}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Features:</span>
                    <span>
                      {[
                        config.integrations.farcaster && "Farcaster",
                        config.integrations.notifications && "Notifications"
                      ].filter(Boolean).join(", ") || "Basic"}
                    </span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between font-medium">
                      <span>Credits Required:</span>
                      <span>{templates.find(t => t.id === config.templateType)?.creditsRequired || 1}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all duration-150 ${
                  isActive ? 'bg-accent text-accent-foreground' :
                  isCompleted ? 'bg-success text-white' :
                  'bg-muted text-muted-foreground'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <div className={`text-sm font-medium ${
                    isActive || isCompleted ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-muted-foreground hidden sm:block">
                    {step.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 w-full bg-muted rounded-full h-2">
          <div 
            className="bg-accent h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      <div className="animate-fade-in">
        {renderStep()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button 
          onClick={handleNext}
          disabled={
            (steps[currentStep].id === "template" && !config.templateType) ||
            (steps[currentStep].id === "customize" && !config.appName.trim())
          }
        >
          {currentStep === steps.length - 1 ? "Deploy App" : "Next"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
