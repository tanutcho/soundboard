"use client"

import React, { useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Trash2, GripVertical } from 'lucide-react';
import { SoundButton as SoundButtonType } from '@/types/soundboard';

interface SoundButtonProps {
  button: SoundButtonType;
  onPlay: () => void;
  onDelete: () => void;
  onEdit: () => void;
  isDragging?: boolean;
}

export const SoundButtonComponent: React.FC<SoundButtonProps> = ({
  button,
  onPlay,
  onDelete,
  onEdit,
  isDragging = false,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: button.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handlePlay = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
    onPlay();
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative group"
    >
      <audio ref={audioRef} src={button.soundUrl} />
      <Button
        onClick={handlePlay}
        onDoubleClick={onEdit}
        className="text-white font-bold relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 border-2 border-white/20"
        style={{ 
          width: '100%',
          height: '150px',
          minHeight: '150px',
          backgroundColor: button.color,
          backgroundImage: `linear-gradient(135deg, ${button.color}, ${button.color}dd)`,
          fontSize: '16px',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center justify-center">
          <span className="truncate max-w-full px-4 text-shadow-sm drop-shadow-md">{button.label}</span>
          {button.keyBinding && (
            <span className="text-xs mt-2 px-2 py-1 bg-black/30 backdrop-blur-sm rounded-full border border-white/20">
              {button.keyBinding}
            </span>
          )}
        </div>
        <div className="absolute inset-0 bg-white/0 hover:bg-white/10 active:bg-white/20 transition-colors duration-200 pointer-events-none" />
      </Button>
      
      <div
        {...attributes}
        {...listeners}
        className="absolute top-3 left-3 cursor-move opacity-0 group-hover:opacity-100 transition-all duration-200 p-2 bg-black/40 backdrop-blur-sm hover:bg-black/60 rounded-lg border border-white/20"
      >
        <GripVertical className="h-4 w-4 text-white drop-shadow-sm" />
      </div>

      <div
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-200 p-2 bg-red-500/80 backdrop-blur-sm hover:bg-red-600 rounded-lg cursor-pointer border border-red-300/20 shadow-lg"
      >
        <Trash2 className="h-4 w-4 text-white drop-shadow-sm" />
      </div>
    </div>
  );
};