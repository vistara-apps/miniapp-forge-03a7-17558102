"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { ComponentPalette } from "./ComponentPalette";
import { Canvas } from "./Canvas";
import { PropertyEditor } from "./PropertyEditor";
import { DraggableItem, createDraggableItem } from "../lib/dnd";

interface DragDropBuilderProps {
  initialItems?: DraggableItem[];
  onItemsChange?: (items: DraggableItem[]) => void;
}

export function DragDropBuilder({
  initialItems = [],
  onItemsChange
}: DragDropBuilderProps) {
  const [items, setItems] = useState<DraggableItem[]>(initialItems);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [isDragging, setIsDragging] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleItemsChange = (newItems: DraggableItem[]) => {
    setItems(newItems);
    onItemsChange?.(newItems);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setIsDragging(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setIsDragging(false);

    const { active, over } = event;

    if (!over) return;

    // Handle dropping from palette to canvas
    if (active.data.current?.type === 'component' && over.id === 'canvas') {
      const draggedItem = active.data.current.item;
      if (draggedItem) {
        const newItem = {
          ...draggedItem,
          id: `${draggedItem.componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        };
        handleItemsChange([...items, newItem]);
      }
    }

    // Handle reordering items on canvas
    if (active.data.current?.type === 'canvas-item' && over.data.current?.type === 'canvas-item') {
      const activeId = active.id as string;
      const overId = over.id as string;

      if (activeId !== overId) {
        const oldIndex = items.findIndex(item => item.id === activeId);
        const newIndex = items.findIndex(item => item.id === overId);

        const newItems = [...items];
        const [removed] = newItems.splice(oldIndex, 1);
        newItems.splice(newIndex, 0, removed);

        handleItemsChange(newItems);
      }
    }
  };

  const handleSelectItem = (itemId: string | null) => {
    setSelectedItemId(itemId);
  };

  const handleUpdateItem = (updates: Partial<DraggableItem>) => {
    if (!selectedItemId) return;

    const updatedItems = items.map(item =>
      item.id === selectedItemId ? { ...item, ...updates } : item
    );
    handleItemsChange(updatedItems);
  };

  const selectedItem = selectedItemId ? items.find(item => item.id === selectedItemId) || null : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-screen bg-background">
        {/* Component Palette */}
        <ComponentPalette onDragStart={() => setIsDragging(true)} />

        {/* Canvas */}
        <Canvas
          items={items}
          onItemsChange={handleItemsChange}
          selectedItemId={selectedItemId}
          onSelectItem={handleSelectItem}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Property Editor */}
        <PropertyEditor
          selectedItem={selectedItem}
          onUpdateItem={handleUpdateItem}
        />
      </div>
    </DndContext>
  );
}

