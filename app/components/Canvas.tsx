"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { DraggableItem, DropZone, COMPONENT_TYPES } from "../lib/dnd";
import { COMPONENT_REGISTRY } from "../lib/component-registry";
import { CanvasItem } from "./CanvasItem";
import { Button } from "./ui/button";
import { Plus, Smartphone, Tablet, Monitor } from "lucide-react";

interface CanvasProps {
  items: DraggableItem[];
  onItemsChange: (items: DraggableItem[]) => void;
  selectedItemId: string | null;
  onSelectItem: (itemId: string | null) => void;
  viewMode: 'mobile' | 'tablet' | 'desktop';
  onViewModeChange: (mode: 'mobile' | 'tablet' | 'desktop') => void;
}

export function Canvas({
  items,
  onItemsChange,
  selectedItemId,
  onSelectItem,
  viewMode,
  onViewModeChange
}: CanvasProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas',
    data: {
      type: 'canvas',
      accepts: Object.values(COMPONENT_TYPES),
    },
  });

  const handleDrop = (event: any) => {
    const { active, over } = event;

    if (!over || over.id !== 'canvas') return;

    const draggedItem = active.data.current?.item;
    if (!draggedItem) return;

    // Add new item to canvas
    const newItem = {
      ...draggedItem,
      id: `${draggedItem.componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    onItemsChange([...items, newItem]);
  };

  const handleItemUpdate = (itemId: string, updates: Partial<DraggableItem>) => {
    const updatedItems = items.map(item =>
      item.id === itemId ? { ...item, ...updates } : item
    );
    onItemsChange(updatedItems);
  };

  const handleItemDelete = (itemId: string) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    onItemsChange(updatedItems);
    if (selectedItemId === itemId) {
      onSelectItem(null);
    }
  };

  const getCanvasWidth = () => {
    switch (viewMode) {
      case 'mobile': return '375px';
      case 'tablet': return '768px';
      case 'desktop': return '1024px';
      default: return '375px';
    }
  };

  const getCanvasHeight = () => {
    switch (viewMode) {
      case 'mobile': return '667px';
      case 'tablet': return '1024px';
      case 'desktop': return '768px';
      default: return '667px';
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Canvas Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-background">
        <div className="flex items-center space-x-4">
          <h3 className="font-semibold">Canvas</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'mobile' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onViewModeChange('mobile')}
            >
              <Smartphone className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'tablet' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onViewModeChange('tablet')}
            >
              <Tablet className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'desktop' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onViewModeChange('desktop')}
            >
              <Monitor className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          {items.length} component{items.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 p-8 bg-gray-50 overflow-auto">
        <div className="flex justify-center">
          <div
            ref={setNodeRef}
            className={`relative bg-white border-2 border-dashed rounded-lg transition-colors ${
              isOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
            style={{
              width: getCanvasWidth(),
              height: getCanvasHeight(),
              minHeight: '400px',
            }}
          >
            {/* Canvas Content */}
            <div className="p-4 h-full overflow-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="text-6xl mb-4">🎨</div>
                  <h3 className="text-lg font-medium mb-2">Start Building Your App</h3>
                  <p className="text-muted-foreground mb-4">
                    Drag components from the library to begin
                  </p>
                  <div className="text-sm text-muted-foreground">
                    Drop components here
                  </div>
                </div>
              ) : (
                <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-4">
                    {items.map((item) => (
                      <CanvasItem
                        key={item.id}
                        item={item}
                        isSelected={selectedItemId === item.id}
                        onSelect={() => onSelectItem(item.id)}
                        onUpdate={(updates) => handleItemUpdate(item.id, updates)}
                        onDelete={() => handleItemDelete(item.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              )}
            </div>

            {/* Drop Indicator */}
            {isOver && (
              <div className="absolute inset-0 flex items-center justify-center bg-blue-500 bg-opacity-10 rounded-lg">
                <div className="text-blue-600 font-medium">Drop component here</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

