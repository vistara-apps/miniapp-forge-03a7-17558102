"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Switch } from "./ui/switch";
import { DraggableItem } from "../lib/dnd";
import { COMPONENT_REGISTRY } from "../lib/component-registry";
import { Settings, Palette, Code } from "lucide-react";

interface PropertyEditorProps {
  selectedItem: DraggableItem | null;
  onUpdateItem: (updates: Partial<DraggableItem>) => void;
}

export function PropertyEditor({ selectedItem, onUpdateItem }: PropertyEditorProps) {
  const [activeTab, setActiveTab] = useState<'properties' | 'style' | 'advanced'>('properties');

  if (!selectedItem) {
    return (
      <div className="w-80 bg-background border-l border-border h-full flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a component to edit its properties</p>
        </div>
      </div>
    );
  }

  const componentDef = COMPONENT_REGISTRY[selectedItem.componentType];
  if (!componentDef) {
    return (
      <div className="w-80 bg-background border-l border-border h-full flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>Unknown component type</p>
        </div>
      </div>
    );
  }

  const handlePropChange = (key: string, value: any) => {
    onUpdateItem({
      props: {
        ...selectedItem.props,
        [key]: value,
      },
    });
  };

  const handleStyleChange = (key: string, value: any) => {
    onUpdateItem({
      style: {
        ...selectedItem.style,
        [key]: value,
      },
    });
  };

  const renderPropertyInput = (key: string, value: any, type: string = 'text') => {
    switch (type) {
      case 'textarea':
        return (
          <Textarea
            value={value || ''}
            onChange={(e) => handlePropChange(key, e.target.value)}
            className="w-full"
          />
        );

      case 'number':
        return (
          <Input
            type="number"
            value={value || ''}
            onChange={(e) => handlePropChange(key, parseFloat(e.target.value) || 0)}
            className="w-full"
          />
        );

      case 'boolean':
        return (
          <Switch
            checked={value || false}
            onCheckedChange={(checked) => handlePropChange(key, checked)}
          />
        );

      case 'select':
        const options = key === 'variant' ? ['primary', 'secondary', 'outline'] :
                      key === 'size' ? ['small', 'medium', 'large'] :
                      key === 'weight' ? ['normal', 'bold', 'light'] :
                      key === 'action' ? ['send', 'receive', 'swap'] :
                      key === 'token' ? ['ETH', 'USDC', 'DAI'] :
                      key === 'source' ? ['farcaster', 'twitter', 'lens'] : [];

        return (
          <Select value={value || ''} onValueChange={(val) => handlePropChange(key, val)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      default:
        return (
          <Input
            value={value || ''}
            onChange={(e) => handlePropChange(key, e.target.value)}
            className="w-full"
          />
        );
    }
  };

  const renderStyleInput = (key: string, value: any) => {
    switch (key) {
      case 'backgroundColor':
      case 'color':
      case 'borderColor':
        return (
          <div className="flex items-center space-x-2">
            <Input
              type="color"
              value={value || '#000000'}
              onChange={(e) => handleStyleChange(key, e.target.value)}
              className="w-12 h-8 p-1 border rounded"
            />
            <Input
              value={value || ''}
              onChange={(e) => handleStyleChange(key, e.target.value)}
              className="flex-1"
              placeholder="#000000"
            />
          </div>
        );

      case 'fontSize':
      case 'width':
      case 'height':
      case 'padding':
      case 'margin':
      case 'borderRadius':
        return (
          <Input
            type="text"
            value={value || ''}
            onChange={(e) => handleStyleChange(key, e.target.value)}
            className="w-full"
            placeholder={key === 'fontSize' ? '16px' : key === 'padding' ? '8px' : 'auto'}
          />
        );

      case 'fontWeight':
        return (
          <Select value={value || 'normal'} onValueChange={(val) => handleStyleChange(key, val)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="bold">Bold</SelectItem>
              <SelectItem value="lighter">Light</SelectItem>
            </SelectContent>
          </Select>
        );

      case 'textAlign':
        return (
          <Select value={value || 'left'} onValueChange={(val) => handleStyleChange(key, val)}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="left">Left</SelectItem>
              <SelectItem value="center">Center</SelectItem>
              <SelectItem value="right">Right</SelectItem>
            </SelectContent>
          </Select>
        );

      default:
        return (
          <Input
            value={value || ''}
            onChange={(e) => handleStyleChange(key, e.target.value)}
            className="w-full"
          />
        );
    }
  };

  return (
    <div className="w-80 bg-background border-l border-border h-full overflow-y-auto">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-lg flex items-center">
          <Settings className="w-5 h-5 mr-2" />
          Properties
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          {componentDef.name}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('properties')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'properties'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Properties
        </button>
        <button
          onClick={() => setActiveTab('style')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'style'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Palette className="w-4 h-4 inline mr-1" />
          Style
        </button>
        <button
          onClick={() => setActiveTab('advanced')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'advanced'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Code className="w-4 h-4 inline mr-1" />
          Advanced
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {activeTab === 'properties' && (
          <div className="space-y-4">
            <h4 className="font-medium text-sm">Component Properties</h4>
            {Object.entries(componentDef.defaultProps).map(([key, defaultValue]) => (
              <div key={key} className="space-y-2">
                <Label className="text-xs font-medium capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </Label>
                {renderPropertyInput(key, selectedItem.props[key], typeof defaultValue)}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'style' && (
          <div className="space-y-4">
            <h4 className="font-medium text-sm">Visual Styling</h4>
            {Object.entries({ ...componentDef.defaultStyle, ...selectedItem.style }).map(([key, value]) => (
              <div key={key} className="space-y-2">
                <Label className="text-xs font-medium capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </Label>
                {renderStyleInput(key, value)}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="space-y-4">
            <h4 className="font-medium text-sm">Advanced Settings</h4>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Component ID</Label>
              <Input value={selectedItem.id} readOnly className="font-mono text-xs" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Component Type</Label>
              <Input value={selectedItem.componentType} readOnly className="font-mono text-xs" />
            </div>
            <div className="pt-4 border-t">
              <Button variant="outline" size="sm" className="w-full text-red-600 hover:text-red-700">
                Reset to Defaults
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

