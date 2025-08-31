export interface SoundButton {
  id: string;
  label: string;
  soundUrl: string;
  color: string;
  keyBinding?: string;
  order: number;
}

export interface SoundboardConfig {
  buttons: SoundButton[];
  gridColumns: number;
}