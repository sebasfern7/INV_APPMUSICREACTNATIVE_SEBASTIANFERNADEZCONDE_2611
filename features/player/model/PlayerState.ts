export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number; // en segundos
  albumArt?: string;
  uri?: string; // For local files
}

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
  createdAt: number;
}

export type PlaybackMode = 'SEQUENTIAL' | 'SHUFFLE';

export interface PlayerState {
  // Lista principal de canciones (Biblioteca)
  songs: Song[];
  
  // Playlists
  playlists: Playlist[];
  
  // Cola de reproducción
  // contextQueue: Cola de respaldo (Playlist/Album original)
  // userQueue: Cola añadida manualmente ("Play Next")
  queue: Song[]; // Mantenemos nombre 'queue' como la cola de contexto por compatibilidad o refactorizamos?
  // Mejor ser explícitos:
  contextQueue: Song[];
  userQueue: Song[];
  originalQueue: Song[]; // Para restaurar cuando se quita el shuffle
  history: Song[]; // Historial para botón Previous

  // Canción actual
  currentSong: Song | null;
  // currentIndex: number; // Eliminamos currentIndex, usaremos push/shift en las colas
  
  // Estado de reproducción
  isPlaying: boolean;
  playbackMode: PlaybackMode;
  currentTime: number; // segundos transcurridos
  volume: number; // 0.0 a 1.0

  // UI State
  isLoading: boolean;
  error: string | null;
}

export const initialPlayerState: PlayerState = {
  songs: [],
  playlists: [],
  contextQueue: [],
  userQueue: [],
  originalQueue: [],
  history: [],
  currentSong: null,
  isPlaying: false,
  playbackMode: 'SEQUENTIAL',
  currentTime: 0,
  volume: 1.0,
  isLoading: false,
  error: null,
};
