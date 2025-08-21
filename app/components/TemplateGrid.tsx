
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Clock, Star, Zap } from "lucide-react";
import type { Template } from "../lib/types";

interface TemplateGridProps {
  templates: Template[];
  onSelectTemplate: (template: Template) => void;
}

export function TemplateGrid({ templates, onSelectTemplate }: TemplateGridProps) {
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case "beginner": return "bg-success text-white";
      case "intermediate": return "bg-warning text-white";
      case "advanced": return "bg-danger text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {templates.map((template) => (
        <Card key={template.id} className="transition-all duration-150 hover:shadow-lg hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-h4">{template.name}</CardTitle>
                <CardDescription className="mt-2">{template.description}</CardDescription>
              </div>
              <Badge className={getComplexityColor(template.complexity)}>
                {template.complexity}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {template.features.map((feature) => (
                  <span
                    key={feature}
                    className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground"
                  >
                    {feature}
                  </span>
                ))}
              </div>
              
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{template.estimatedTime}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  <span>{template.creditsRequired} credits</span>
                </div>
              </div>

              <Button 
                className="w-full" 
                onClick={() => onSelectTemplate(template)}
              >
                Use This Template
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
