import { Playlist, Song } from '../model/PlayerState';

// Definición de todos los intents posibles
export type PlayerIntent =
  | { type: 'PLAY_SONG'; payload: { song: Song; index: number; contextQueue?: Song[] } }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'NEXT_SONG' }
  | { type: 'PREVIOUS_SONG' }
  | { type: 'SEEK'; payload: { time: number } }
  | { type: 'UPDATE_TIME'; payload: { time: number } }
  | { type: 'ADD_TO_PLAYLIST'; payload: { song: Song; playlistId: string } }
  | { type: 'CREATE_PLAYLIST'; payload: { name: string } }
  | { type: 'IMPORT_SONG'; payload: { song: Song } }
  | { type: 'ADD_TO_QUEUE'; payload: { song: Song } }
  | { type: 'PLAY_ALL'; payload: { shuffle: boolean } }
  | { type: 'SET_PLAYLISTS'; payload: { playlists: Playlist[] } }
  | { type: 'LOAD_SONGS'; payload: { songs: Song[] } }
  | { type: 'UPDATE_SONG_DURATION'; payload: { songId: string; duration: number } }
  | { type: 'DELETE_SONG'; payload: { songId: string } }
  | { type: 'CLEAR_USER_QUEUE' }
  | { type: 'SET_VOLUME'; payload: { volume: number } }
  | { type: 'SET_ERROR'; payload: { error: string } }
  | { type: 'CLEAR_ERROR' };

// Action creators para facilitar el dispatch
export const PlayerActions = {
  playSong: (song: Song, index: number, contextQueue?: Song[]): PlayerIntent => ({
    type: 'PLAY_SONG',
    payload: { song, index, contextQueue },
  }),
  pause: (): PlayerIntent => ({ type: 'PAUSE' }),
  resume: (): PlayerIntent => ({ type: 'RESUME' }),
  nextSong: (): PlayerIntent => ({ type: 'NEXT_SONG' }),
  previousSong: (): PlayerIntent => ({ type: 'PREVIOUS_SONG' }),
  seek: (time: number): PlayerIntent => ({ type: 'SEEK', payload: { time } }),
  updateTime: (time: number): PlayerIntent => ({
    type: 'UPDATE_TIME',
    payload: { time },
  }),
  addToPlaylist: (song: Song, playlistId: string): PlayerIntent => ({
    type: 'ADD_TO_PLAYLIST',
    payload: { song, playlistId },
  }),
  createPlaylist: (name: string): PlayerIntent => ({
    type: 'CREATE_PLAYLIST',
    payload: { name },
  }),
  importSong: (song: Song): PlayerIntent => ({
    type: 'IMPORT_SONG',
    payload: { song },
  }),
  addToQueue: (song: Song): PlayerIntent => ({
    type: 'ADD_TO_QUEUE',
    payload: { song },
  }),
  playAll: (shuffle: boolean = false): PlayerIntent => ({
    type: 'PLAY_ALL',
    payload: { shuffle },
  }),
  setPlaylists: (playlists: Playlist[]): PlayerIntent => ({
    type: 'SET_PLAYLISTS',
    payload: { playlists },
  }),
  loadSongs: (songs: Song[]): PlayerIntent => ({
    type: 'LOAD_SONGS',
    payload: { songs },
  }),
  updateSongDuration: (songId: string, duration: number): PlayerIntent => ({
    type: 'UPDATE_SONG_DURATION',
    payload: { songId, duration },
  }),
  deleteSong: (songId: string): PlayerIntent => ({
    type: 'DELETE_SONG',
    payload: { songId },
  }),
  clearUserQueue: (): PlayerIntent => ({
    type: 'CLEAR_USER_QUEUE',
  }),
  setVolume: (volume: number): PlayerIntent => ({
    type: 'SET_VOLUME',
    payload: { volume },
  }),
};
