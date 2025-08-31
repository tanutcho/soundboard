"use client"

import React, { useState, useEffect, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { Button } from '@/components/ui/button';
import { Plus, Settings, Save } from 'lucide-react';
import { SoundButton, SoundboardConfig } from '@/types/soundboard';
import { SoundButtonComponent } from './SoundButton';
import { EditSoundDialog } from './EditSoundDialog';

const DEFAULT_SOUNDS = [
  { id: '1', label: 'Chicken', soundUrl: 'https://www.soundjay.com/misc/chicken-2.wav', color: '#EF4444', keyBinding: '1', order: 0 },
  { id: '2', label: 'Applause', soundUrl: 'https://www.soundjay.com/human/applause-01.wav', color: '#3B82F6', keyBinding: '2', order: 1 },
  { id: '3', label: 'Bell', soundUrl: 'https://www.soundjay.com/misc/bell-ringing-05.wav', color: '#10B981', keyBinding: '3', order: 2 },
];

export const Soundboard: React.FC = () => {
  const [config, setConfig] = useState<SoundboardConfig>({
    buttons: DEFAULT_SOUNDS,
    gridColumns: 4,
  });
  const [editingButton, setEditingButton] = useState<SoundButton | undefined>();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [screenWidth, setScreenWidth] = useState(1200);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load configuration from API
  useEffect(() => {
    loadConfiguration();
  }, []);

  // Track screen size for responsive grid
  useEffect(() => {
    const updateScreenWidth = () => setScreenWidth(window.innerWidth);
    updateScreenWidth();
    window.addEventListener('resize', updateScreenWidth);
    return () => window.removeEventListener('resize', updateScreenWidth);
  }, []);

  // Keyboard event listener
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const key = e.key.toUpperCase();
      const button = config.buttons.find(b => b.keyBinding === key);
      
      if (button) {
        const audio = new Audio(button.soundUrl);
        audio.play();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [config.buttons]);

  const loadConfiguration = async () => {
    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = await response.json();
        if (data && data.buttons && data.buttons.length > 0) {
          setConfig(data);
        }
      }
    } catch (error) {
      console.error('Failed to load configuration:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveConfiguration = async () => {
    setIsSaving(true);
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
    } catch (error) {
      console.error('Failed to save configuration:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setConfig((prev) => {
        const oldIndex = prev.buttons.findIndex((b) => b.id === active.id);
        const newIndex = prev.buttons.findIndex((b) => b.id === over.id);
        
        const newButtons = arrayMove(prev.buttons, oldIndex, newIndex).map(
          (button, index) => ({ ...button, order: index })
        );
        
        return { ...prev, buttons: newButtons };
      });
    }
  };

  const handleAddSound = (soundData: Partial<SoundButton>) => {
    const newButton: SoundButton = {
      id: Date.now().toString(),
      label: soundData.label || 'New Sound',
      soundUrl: soundData.soundUrl || '',
      color: soundData.color || '#3B82F6',
      keyBinding: soundData.keyBinding,
      order: config.buttons.length,
    };
    
    setConfig((prev) => ({
      ...prev,
      buttons: [...prev.buttons, newButton],
    }));
  };

  const handleEditSound = (soundData: Partial<SoundButton>) => {
    if (!editingButton) return;
    
    setConfig((prev) => ({
      ...prev,
      buttons: prev.buttons.map((b) =>
        b.id === editingButton.id ? { ...b, ...soundData } : b
      ),
    }));
    setEditingButton(undefined);
  };

  const handleDeleteSound = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      buttons: prev.buttons.filter((b) => b.id !== id),
    }));
  };

  const handleGridColumnsChange = (columns: number) => {
    setConfig((prev) => ({ ...prev, gridColumns: columns }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading soundboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="flex flex-col lg:flex-row justify-between items-center mb-8 gap-6">
          <div className="text-center lg:text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Soundboard
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Create and customize your audio experience
            </p>
          </div>
          
          <div className="flex gap-3 flex-wrap justify-center">
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              size="lg"
              className="gap-2 shadow-lg hover:shadow-xl transition-all duration-200 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            >
              <Plus className="h-5 w-5" />
              Add Sound
            </Button>
            
            <div className="flex items-center gap-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm px-4 py-2 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
              <Settings className="h-4 w-4 text-slate-600 dark:text-slate-400" />
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Grid:</label>
              <select
                value={config.gridColumns}
                onChange={(e) => handleGridColumnsChange(Number(e.target.value))}
                className="border-0 bg-transparent text-sm font-medium text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value={2}>2 cols</option>
                <option value={3}>3 cols</option>
                <option value={4}>4 cols</option>
                <option value={5}>5 cols</option>
                <option value={6}>6 cols</option>
              </select>
            </div>
            
            <Button
              onClick={saveConfiguration}
              variant="outline"
              disabled={isSaving}
              size="lg"
              className="gap-2 shadow-lg hover:shadow-xl transition-all duration-200 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700"
            >
              <Save className="h-5 w-5" />
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
        </div>
      </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={config.buttons.map(b => b.id)}
            strategy={rectSortingStrategy}
          >
            <div
              className="w-full px-2"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${
                  screenWidth < 480 ? 1 
                  : screenWidth < 640 ? Math.min(config.gridColumns, 2)
                  : screenWidth < 1024 ? Math.min(config.gridColumns, 3)
                  : config.gridColumns
                }, 1fr)`,
                gap: '1rem',
                width: '100%',
              }}
            >
            {config.buttons.map((button) => (
              <SoundButtonComponent
                key={button.id}
                button={button}
                onPlay={() => {}}
                onDelete={() => handleDeleteSound(button.id)}
                onEdit={() => setEditingButton(button)}
              />
            ))}
            
            {config.buttons.length === 0 && (
              <div className="col-span-full">
                <div className="text-center py-16 px-8">
                  <div className="bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-2xl p-12 border border-slate-200 dark:border-slate-700 shadow-inner">
                    <div className="text-6xl mb-6 opacity-50">🎵</div>
                    <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">No sounds added yet</h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-6">Start building your soundboard by adding your first audio clip</p>
                    <Button 
                      onClick={() => setIsAddDialogOpen(true)} 
                      size="lg"
                      className="gap-2 shadow-lg hover:shadow-xl transition-all duration-200 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                    >
                      <Plus className="h-5 w-5" />
                      Add Your First Sound
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </SortableContext>
      </DndContext>

      <EditSoundDialog
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onSave={handleAddSound}
      />

      <EditSoundDialog
        isOpen={!!editingButton}
        onClose={() => setEditingButton(undefined)}
        onSave={handleEditSound}
        button={editingButton}
      />

      {config.buttons.length > 0 && (
        <div className="mt-8 mx-6">
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-slate-200 flex items-center gap-2">
              ⌨️ Keyboard Shortcuts
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {config.buttons
                .filter(b => b.keyBinding)
                .map(b => (
                  <div key={b.id} className="flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <kbd className="px-3 py-1 bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-md shadow-sm font-bold min-w-[32px] text-center">
                      {b.keyBinding}
                    </kbd>
                    <span className="text-slate-700 dark:text-slate-300 truncate">{b.label}</span>
                  </div>
                ))}
            </div>
            {config.buttons.filter(b => b.keyBinding).length === 0 && (
              <p className="text-slate-500 dark:text-slate-400 text-sm italic">No keyboard shortcuts assigned yet. Double-click any sound button to add one!</p>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};