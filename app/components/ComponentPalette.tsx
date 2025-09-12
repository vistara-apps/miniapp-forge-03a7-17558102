"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { COMPONENT_REGISTRY, getComponentsByCategory, getAllCategories } from "../lib/component-registry";
import { createDraggableItem } from "../lib/dnd";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

interface DraggableComponentProps {
  component: any;
  onDragStart?: () => void;
}

function DraggableComponent({ component, onDragStart }: DraggableComponentProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${component.type}`,
    data: {
      type: 'component',
      item: createDraggableItem(component.type, component.defaultProps, component.defaultStyle),
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="cursor-grab active:cursor-grabbing"
      onMouseDown={onDragStart}
    >
      <Card className="transition-all duration-150 hover:shadow-md hover:scale-105">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{component.icon}</div>
            <div className="flex-1">
              <h4 className="font-medium text-sm">{component.name}</h4>
              <p className="text-xs text-muted-foreground">{component.description}</p>
            </div>
          </div>
          <div className="mt-3">
            {component.preview(component.defaultProps)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface ComponentPaletteProps {
  onDragStart?: () => void;
}

export function ComponentPalette({ onDragStart }: ComponentPaletteProps) {
  const categories = getAllCategories();

  return (
    <div className="w-80 bg-background border-r border-border h-full overflow-y-auto">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-lg">Component Library</h3>
        <p className="text-sm text-muted-foreground">Drag components to build your app</p>
      </div>

      <Tabs defaultValue={categories[0]} className="w-full">
        <TabsList className="grid w-full grid-cols-4 m-4">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category} className="text-xs">
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="p-4">
            <div className="space-y-3">
              {getComponentsByCategory(category).map((component) => (
                <DraggableComponent
                  key={component.type}
                  component={component}
                  onDragStart={onDragStart}
                />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

