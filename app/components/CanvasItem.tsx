"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DraggableItem } from "../lib/dnd";
import { COMPONENT_REGISTRY } from "../lib/component-registry";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { GripVertical, Settings, Trash2, Copy } from "lucide-react";

interface CanvasItemProps {
  item: DraggableItem;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<DraggableItem>) => void;
  onDelete: () => void;
}

export function CanvasItem({
  item,
  isSelected,
  onSelect,
  onUpdate,
  onDelete
}: CanvasItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    data: {
      type: 'canvas-item',
      item,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const componentDef = COMPONENT_REGISTRY[item.componentType];
  if (!componentDef) {
    return (
      <div className="p-4 border border-red-300 rounded-lg bg-red-50">
        <div className="text-red-600">Unknown component type: {item.componentType}</div>
      </div>
    );
  }

  const handleDuplicate = () => {
    const duplicatedItem: DraggableItem = {
      ...item,
      id: `${item.componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    // This would need to be handled by the parent component
    // For now, we'll just log it
    console.log('Duplicate item:', duplicatedItem);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group transition-all duration-150 ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onSelect}
    >
      {/* Component Toolbar */}
      {(isSelected || isHovered) && (
        <div className="absolute -top-8 left-0 z-10 flex items-center space-x-1 bg-white border border-border rounded shadow-sm p-1">
          <button
            {...attributes}
            {...listeners}
            className="p-1 hover:bg-gray-100 rounded cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-3 h-3" />
          </button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation();
              handleDuplicate();
            }}
          >
            <Copy className="w-3 h-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation();
              // Open settings modal or panel
              console.log('Open settings for', item.id);
            }}
          >
            <Settings className="w-3 h-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Component Content */}
      <div className="relative">
        {componentDef.component ? (
          <componentDef.component
            {...item.props}
            style={{ ...componentDef.defaultStyle, ...item.style }}
          />
        ) : (
          componentDef.preview({
            ...item.props,
            style: { ...componentDef.defaultStyle, ...item.style },
          })
        )}

        {/* Selection Indicator */}
        {isSelected && (
          <div className="absolute inset-0 border-2 border-blue-500 border-dashed rounded pointer-events-none" />
        )}
      </div>

      {/* Component Label */}
      <div className="mt-2 text-xs text-muted-foreground text-center">
        {componentDef.name}
      </div>
    </div>
  );
}
