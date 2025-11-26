import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import React, { createContext, ReactNode, useContext, useEffect, useReducer, useRef, useState } from 'react';
import { PlayerActions, PlayerIntent } from '../intent/PlayerIntent';
import { playerReducer } from '../model/PlayerReducer';
import { initialPlayerState, PlayerState } from '../model/PlayerState';

interface PlayerContextType {
  state: PlayerState;
  dispatch: React.Dispatch<PlayerIntent>;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  togglePlayPause: () => void; // <--- ADDED
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);
const PLAYLISTS_STORAGE_KEY = '@appmusica_playlists';
const SONGS_STORAGE_KEY = '@appmusica_songs';

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, initialPlayerState);
  const [isLoaded, setIsLoaded] = useState(false); // <-- NUEVO: Flag para evitar sobreescritura inicial
  
  // Refs para el control de audio
  const soundRef = useRef<Audio.Sound | null>(null);
  const currentSongIdRef = useRef<string | null>(null);
  const isPlayingRef = useRef<boolean>(false);

  // 1. Configuración de Audio Mode
  useEffect(() => {
    const initAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true, // Expo Go soporta esto parcialmente (solo foreground activo)
          interruptionModeIOS: InterruptionModeIOS.DoNotMix,
          interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
          shouldDuckAndroid: true,
        });
      } catch (e) {
        console.log('Error setting audio mode:', e);
      }
    };
    initAudio();
  }, []);

  // 2. Lógica de Reproducción (Sync State -> Expo AV)
  useEffect(() => {
    const manageAudio = async () => {
      const { currentSong, isPlaying } = state;

      // Si no hay canción, descargar
      if (!currentSong) {
        if (soundRef.current) {
          await soundRef.current.unloadAsync();
          soundRef.current = null;
          currentSongIdRef.current = null;
        }
        return;
      }

      // Cambio de canción
      if (currentSong.id !== currentSongIdRef.current) {
        try {
          // Descargar anterior
          if (soundRef.current) {
            await soundRef.current.unloadAsync();
          }

          // Cargar nueva
          const { sound } = await Audio.Sound.createAsync(
            { uri: currentSong.uri || '' },
            { shouldPlay: isPlaying },
            (status) => {
              if (status.isLoaded) {
                // -- CORRECCIÓN DE DURACIÓN --
                // Si la canción tiene duración 0 (desconocida), la actualizamos con la real
                if (currentSong.duration === 0 && status.durationMillis) {
                    const durationInSeconds = status.durationMillis / 1000;
                    dispatch(PlayerActions.updateSongDuration(currentSong.id, durationInSeconds));
                }
                // -----------------------------

                // Actualizar tiempo
                // Despachamos updateTime solo si la diferencia es significativa para evitar render loop
                // OJO: En MVI estricto esto llena el log de acciones.
                // Para demo está bien.
                dispatch(PlayerActions.updateTime(status.positionMillis / 1000));

                if (status.didJustFinish) {
                   dispatch(PlayerActions.nextSong());
                }
              }
            }
          );

          soundRef.current = sound;
          currentSongIdRef.current = currentSong.id;

        } catch (error) {
          console.error("Error loading sound:", error);
        }
      } else {
        // Misma canción, cambio de estado Play/Pause
        if (soundRef.current) {
           try {
               // Sincronización robusta: forzamos el estado shouldPlay
               // Esto maneja tanto play como pause en una sola llamada
               await soundRef.current.setStatusAsync({ shouldPlay: isPlaying });
           } catch (error) {
               console.log("Error toggling play/pause:", error);
           }
        }
      }
      
      isPlayingRef.current = isPlaying;
    };

    manageAudio();
  }, [state.currentSong, state.isPlaying]);

  // Cargar Playlists y Canciones al inicio
  useEffect(() => {
    const loadData = async () => {
      try {
        // Cargar Playlists
        const playlistsJson = await AsyncStorage.getItem(PLAYLISTS_STORAGE_KEY);
        if (playlistsJson != null) {
          const playlists = JSON.parse(playlistsJson);
          dispatch(PlayerActions.setPlaylists(playlists));
        }

        // Cargar Canciones Importadas
        const songsJson = await AsyncStorage.getItem(SONGS_STORAGE_KEY);
        if (songsJson != null) {
          const songs = JSON.parse(songsJson);
          dispatch(PlayerActions.loadSongs(songs));
        }
      } catch (e) {
        console.log("Error loading persisted data:", e);
      } finally {
        setIsLoaded(true); // <-- Marcamos como cargado al finalizar
      }
    };
    loadData();
  }, []);

  // Guardar Playlists
  useEffect(() => {
    if (!isLoaded) return; // <-- IMPORTANTE: No guardar si aún no cargamos

    const savePlaylists = async () => {
        try {
            await AsyncStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(state.playlists));
        } catch(e) {}
    };
    savePlaylists();
  }, [state.playlists, isLoaded]);

  // Guardar Canciones
  useEffect(() => {
    if (!isLoaded) return; // <-- IMPORTANTE: No guardar si aún no cargamos

    const saveSongs = async () => {
      try {
        await AsyncStorage.setItem(SONGS_STORAGE_KEY, JSON.stringify(state.songs));
      } catch (e) {
        console.log("Error saving songs:", e);
      }
    };
    saveSongs();
  }, [state.songs, isLoaded]);

  // Seek function
  const seek = async (time: number) => {
    // 1. Actualizar estado UI inmediatamente para feedback visual
    dispatch(PlayerActions.seek(time)); 
    
    // 2. Si hay audio, actualizar posición
    if (soundRef.current) {
        // IMPORTANTE: Si estaba pausado, setPositionAsync NO inicia reproducción automática
        // Si estaba reproduciendo, sigue reproduciendo desde el nuevo punto.
        await soundRef.current.setPositionAsync(time * 1000);
    }
  };

  // Volume function
  const setVolume = async (volume: number) => {
    if (soundRef.current) {
        await soundRef.current.setVolumeAsync(volume);
    }
    dispatch(PlayerActions.setVolume(volume));
  };

  // Toggle Play/Pause function
  const togglePlayPause = async () => {
    const shouldPlay = !state.isPlaying;
    
    // 1. Dispatch intent immediately for UI update
    if (shouldPlay) {
        dispatch(PlayerActions.resume());
    } else {
        dispatch(PlayerActions.pause());
    }

    // 2. Control Audio immediately
    if (soundRef.current) {
        try {
            if (shouldPlay) {
                await soundRef.current.playAsync();
            } else {
                await soundRef.current.pauseAsync();
            }
        } catch (error) {
            console.log("Error in togglePlayPause:", error);
        }
    }
  };

  return (
    <PlayerContext.Provider value={{ state, dispatch, seek, setVolume, togglePlayPause }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error('usePlayer must be used within a PlayerProvider');
  return context;
}
