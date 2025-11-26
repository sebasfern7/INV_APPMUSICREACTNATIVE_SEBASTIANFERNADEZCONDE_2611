import { PlayerIntent } from '../intent/PlayerIntent';
import { PlayerState, Playlist } from './PlayerState';

// Helper para shuffle (Fisher-Yates)
function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export function playerReducer(
  state: PlayerState,
  intent: PlayerIntent
): PlayerState {
  switch (intent.type) {
    case 'PLAY_SONG': {
      const { song, contextQueue } = intent.payload;
      
      // Nueva lógica de colas:
      // 1. La canción seleccionada es la actual.
      // 2. userQueue se limpia (comenzamos sesión nueva).
      // 3. contextQueue se llena con el resto de la lista.
      
      // Si no hay contextQueue explícito, usamos state.songs (biblioteca entera)
      // Pero necesitamos el índice correcto de la canción seleccionada en esa lista.
      const sourceList = contextQueue || state.songs;
      const selectedIndex = sourceList.findIndex(s => s.id === song.id);
      
      const newContextQueue = selectedIndex !== -1 
        ? sourceList.slice(selectedIndex + 1) 
        : [];

      return {
        ...state,
        currentSong: song,
        // currentIndex: index, // Ya no usamos currentIndex global
        contextQueue: newContextQueue,
        userQueue: [], // Limpiar cola de usuario al iniciar nueva reproducción
        originalQueue: [...sourceList], // Guardamos contexto original
        history: [], // Reiniciar historial
        isPlaying: true,
        currentTime: 0,
      };
    }

    case 'NEXT_SONG': {
      // Prioridad: 1. User Queue, 2. Context Queue
      let nextSong = null;
      let newUserQueue = [...state.userQueue];
      let newContextQueue = [...state.contextQueue];
      let newHistory = state.currentSong ? [...state.history, state.currentSong] : state.history;

      if (newUserQueue.length > 0) {
        nextSong = newUserQueue.shift();
      } else if (newContextQueue.length > 0) {
        nextSong = newContextQueue.shift();
      }

      if (!nextSong) return { ...state, isPlaying: false };

      return {
        ...state,
        currentSong: nextSong,
        userQueue: newUserQueue,
        contextQueue: newContextQueue,
        history: newHistory,
        currentTime: 0,
        isPlaying: true,
      };
    }

    case 'PREVIOUS_SONG': {
      if (state.history.length === 0) {
          // Si no hay historial, reiniciar canción actual
          return { ...state, currentTime: 0 };
      }

      const previousSong = state.history[state.history.length - 1];
      const newHistory = state.history.slice(0, -1);
      
      // Ponemos la canción actual de vuelta al principio de contextQueue? 
      // O simplemente la descartamos? Apple Music suele volver atrás en historial.
      // Para simplicidad, volvemos atrás y la actual vuelve a ser "next" en teoría, 
      // pero MVI simple: solo cambiamos current.
      
      // Opción avanzada: Restaurar estado exacto es complejo.
      // Simplemente tocamos la anterior.
      
      return {
        ...state,
        currentSong: previousSong,
        history: newHistory,
        currentTime: 0,
        isPlaying: true,
        // Nota: Esto pierde la canción que estaba sonando si no la metemos en userQueue/contextQueue.
        // Para un "Previous" robusto, deberíamos usar un puntero en una lista inmutable, 
        // pero con colas dinámicas, Previous es destructivo o solo de navegación.
        // Dejémoslo así por ahora (estándar en muchos players simples).
        // Una mejora sería: newContextQueue = [currentSong, ...contextQueue]
        contextQueue: state.currentSong ? [state.currentSong, ...state.contextQueue] : state.contextQueue
      };
    }

    case 'ADD_TO_QUEUE':
      return {
        ...state,
        userQueue: [...state.userQueue, intent.payload.song],
      };

    case 'CLEAR_USER_QUEUE':
        return {
            ...state,
            userQueue: [],
        };

    case 'PLAY_ALL': {
      const { shuffle } = intent.payload;
      let allSongs = [...state.songs];
      
      if (shuffle) {
        allSongs = shuffleArray(allSongs);
      }

      if (allSongs.length === 0) return state;

      const firstSong = allSongs[0];
      const rest = allSongs.slice(1);

      return {
        ...state,
        currentSong: firstSong,
        userQueue: [],
        contextQueue: rest,
        originalQueue: [...state.songs],
        history: [],
        isPlaying: true,
        playbackMode: shuffle ? 'SHUFFLE' : 'SEQUENTIAL',
        currentTime: 0,
      };
    }

    case 'CREATE_PLAYLIST': {
      const newPlaylist: Playlist = {
        id: Date.now().toString(),
        name: intent.payload.name,
        songs: [],
        createdAt: Date.now(),
      };
      return {
        ...state,
        playlists: [...state.playlists, newPlaylist],
      };
    }

    case 'ADD_TO_PLAYLIST': {
      const { song, playlistId } = intent.payload;
      const updatedPlaylists = state.playlists.map(p => {
        if (p.id === playlistId) {
          return { ...p, songs: [...p.songs, song] };
        }
        return p;
      });
      return {
        ...state,
        playlists: updatedPlaylists,
      };
    }
    
    case 'SET_PLAYLISTS':
      return {
        ...state,
        playlists: intent.payload.playlists,
      };

    case 'IMPORT_SONG':
        return {
          ...state,
          songs: [...state.songs, intent.payload.song],
        };

    case 'LOAD_SONGS':
      return {
        ...state,
        songs: intent.payload.songs,
      };

    case 'UPDATE_SONG_DURATION': {
      const { songId, duration } = intent.payload;
      
      // Actualizar en lista principal
      const updatedSongs = state.songs.map(s => 
        s.id === songId ? { ...s, duration } : s
      );

      // Actualizar en currentSong si coincide
      const updatedCurrentSong = state.currentSong?.id === songId 
        ? { ...state.currentSong, duration } 
        : state.currentSong;

      // Actualizar en colas
      const updatedUserQueue = state.userQueue.map(s => 
         s.id === songId ? { ...s, duration } : s
      );
      const updatedContextQueue = state.contextQueue.map(s => 
         s.id === songId ? { ...s, duration } : s
      );

      return {
        ...state,
        songs: updatedSongs,
        currentSong: updatedCurrentSong,
        userQueue: updatedUserQueue,
        contextQueue: updatedContextQueue,
      };
    }

    case 'DELETE_SONG': {
      const { songId } = intent.payload;
      
      // 1. Eliminar de la biblioteca principal
      const newSongs = state.songs.filter(s => s.id !== songId);

      // 2. Eliminar de las colas
      const newUserQueue = state.userQueue.filter(s => s.id !== songId);
      const newContextQueue = state.contextQueue.filter(s => s.id !== songId);

      // 3. Verificar si la canción eliminada es la que está sonando
      let newCurrentSong = state.currentSong;
      let newIsPlaying = state.isPlaying;

      if (state.currentSong?.id === songId) {
        // Si se borra la actual, paramos la reproducción (o podríamos llamar a NEXT_SONG)
        newCurrentSong = null;
        newIsPlaying = false;
      }

      // 4. Eliminar de las playlists también
      const newPlaylists = state.playlists.map(p => ({
        ...p,
        songs: p.songs.filter(s => s.id !== songId)
      }));

      return {
        ...state,
        songs: newSongs,
        userQueue: newUserQueue,
        contextQueue: newContextQueue,
        currentSong: newCurrentSong,
        isPlaying: newIsPlaying,
        playlists: newPlaylists
      };
    }

    case 'SET_VOLUME':
      return {
        ...state,
        volume: intent.payload.volume,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: intent.payload.error,
        isLoading: false,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
}
