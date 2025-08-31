"use client"

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SoundButton } from '@/types/soundboard';

interface EditSoundDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (button: Partial<SoundButton>) => void;
  button?: SoundButton;
}

export const EditSoundDialog: React.FC<EditSoundDialogProps> = ({
  isOpen,
  onClose,
  onSave,
  button,
}) => {
  const [formData, setFormData] = useState({
    label: '',
    soundUrl: '',
    color: '#3B82F6',
    keyBinding: '',
  });

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');

  useEffect(() => {
    if (button) {
      setFormData({
        label: button.label,
        soundUrl: button.soundUrl,
        color: button.color,
        keyBinding: button.keyBinding || '',
      });
    } else {
      setFormData({
        label: '',
        soundUrl: '',
        color: '#3B82F6',
        keyBinding: '',
      });
    }
    setAudioFile(null);
    setUploadError('');
  }, [button]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File too large. Maximum size is 10MB.');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('audio/')) {
      setUploadError('Please select an audio file.');
      return;
    }

    setAudioFile(file);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('audio', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const { url } = await response.json();
      setFormData(prev => ({ ...prev, soundUrl: url }));
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.soundUrl && !audioFile) {
      setUploadError('Please provide a sound file or URL.');
      return;
    }

    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{button ? 'Edit Sound' : 'Add New Sound'}</DialogTitle>
          <DialogDescription>
            Configure your sound button settings
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="label" className="text-right">
                Label
              </Label>
              <Input
                id="label"
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                className="col-span-3"
                required
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="sound" className="text-right">
                Sound File
              </Label>
              <div className="col-span-3">
                <Input
                  id="sound"
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  className="cursor-pointer"
                  disabled={isUploading}
                />
                {isUploading && (
                  <p className="text-sm text-blue-600 mt-1">
                    Uploading... Please wait.
                  </p>
                )}
                {uploadError && (
                  <p className="text-sm text-red-600 mt-1">
                    {uploadError}
                  </p>
                )}
                {formData.soundUrl && !audioFile && !isUploading && (
                  <p className="text-sm text-green-600 mt-1">
                    ✓ Audio file ready
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  Max size: 10MB. Formats: MP3, WAV, OGG, M4A
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="soundUrl" className="text-right">
                Or URL
              </Label>
              <Input
                id="soundUrl"
                type="url"
                value={audioFile ? '' : formData.soundUrl}
                onChange={(e) => setFormData({ ...formData, soundUrl: e.target.value })}
                className="col-span-3"
                placeholder="https://example.com/sound.mp3"
                disabled={!!audioFile}
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="color" className="text-right">
                Color
              </Label>
              <div className="col-span-3 flex gap-2">
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="flex-1"
                  placeholder="#3B82F6"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="keyBinding" className="text-right">
                Key Binding
              </Label>
              <Input
                id="keyBinding"
                value={formData.keyBinding}
                onChange={(e) => setFormData({ ...formData, keyBinding: e.target.value.slice(0, 1).toUpperCase() })}
                className="col-span-3"
                placeholder="Press a key (1-9, A-Z)"
                maxLength={1}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {button ? 'Save Changes' : 'Add Sound'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};