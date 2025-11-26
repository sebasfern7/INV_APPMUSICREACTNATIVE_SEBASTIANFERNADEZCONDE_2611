import { OptionModal } from '@/components/OptionModal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { Dimensions, Image, Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { PlayerActions } from '../intent/PlayerIntent';
import { usePlayer } from '../view/PlayerContext';

const { width, height } = Dimensions.get('window');

export function PlayerControls() {
  const { state, dispatch, seek, setVolume, togglePlayPause } = usePlayer();
  const [queueVisible, setQueueVisible] = useState(false);
  const [optionsVisible, setOptionsVisible] = useState(false);

  if (!state.currentSong) {
    return (
      <ThemedView style={styles.emptyContainer}>
        <ThemedText>No hay canción seleccionada</ThemedText>
      </ThemedView>
    );
  }

  const handlePlayPause = () => {
    togglePlayPause();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = state.currentSong.duration > 0 
    ? state.currentTime / state.currentSong.duration 
    : 0;

  return (
    <ThemedView style={styles.container}>
      {/* Drag Indicator */}
      <View style={styles.dragIndicator} />

      {/* Album Art */}
      <View style={styles.albumArtContainer}>
        <View style={styles.albumArt}>
          {state.currentSong.albumArt ? (
            <Image
              source={{ uri: state.currentSong.albumArt }}
              style={{ width: '100%', height: '100%', borderRadius: 12 }}
              resizeMode="cover"
            />
          ) : (
            <Ionicons name="musical-note" size={120} color="#ccc" />
          )}
        </View>
      </View>

      {/* Song Info */}
      <View style={styles.songInfo}>
        <View style={{flex: 1}}>
          <ThemedText style={styles.songTitle} numberOfLines={1}>{state.currentSong.title}</ThemedText>
          <ThemedText style={styles.artistName} numberOfLines={1}>{state.currentSong.artist}</ThemedText>
        </View>
        
        {/* More options */}
        <TouchableOpacity style={styles.moreButton} onPress={() => setOptionsVisible(true)}>
          <Ionicons name="ellipsis-horizontal-circle" size={30} color="#FA2D48" />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <Slider
            style={{width: '100%', height: 40}}
            minimumValue={0}
            maximumValue={state.currentSong.duration > 0 ? state.currentSong.duration : 1}
            value={state.currentTime} // Should trigger re-render when currentTime changes
            minimumTrackTintColor="#FA2D48"
            maximumTrackTintColor="#E0E0E0"
            thumbTintColor="#FA2D48"
            onSlidingComplete={(value) => {
                seek(value);
            }}
            onSlidingStart={() => {
                // Opcional: pausar actualizaciones visuales si causa conflicto
            }}
        />
        <View style={styles.timeContainer}>
          <ThemedText style={styles.timeText}>
            {formatTime(state.currentTime)}
          </ThemedText>
          <ThemedText style={styles.timeText}>
            {formatTime(state.currentSong.duration)}
          </ThemedText>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          onPress={() => dispatch(PlayerActions.previousSong())}
          style={styles.controlButton}
        >
          <Ionicons name="play-skip-back" size={40} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handlePlayPause} style={styles.playPauseButton}>
          <Ionicons
            name={state.isPlaying ? 'pause' : 'play'}
            size={54}
            color="#000"
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => dispatch(PlayerActions.nextSong())}
          style={styles.controlButton}
        >
          <Ionicons name="play-skip-forward" size={40} color="#000" />
        </TouchableOpacity>
      </View>

      {/* Volume Slider */}
      <View style={styles.bottomIcons}>
        <Ionicons name="volume-low" size={24} color="#888" />
        <Slider
            style={{flex: 1, marginHorizontal: 10}}
            minimumValue={0}
            maximumValue={1}
            value={state.volume}
            minimumTrackTintColor="#ccc"
            maximumTrackTintColor="#eee"
            thumbTintColor="#ccc"
            onValueChange={(val) => setVolume(val)}
        />
        <Ionicons name="volume-high" size={24} color="#888" />
      </View>

       <View style={styles.footerIcons}>
        {/* Removed Chat Bubble Icon as requested */}
        <TouchableOpacity 
            style={styles.footerIcon} 
            onPress={() => setQueueVisible(true)}
        >
            <Ionicons name="list" size={24} color="#FA2D48" />
        </TouchableOpacity>
       </View>

       {/* Queue Modal */}
       <Modal
        visible={queueVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setQueueVisible(false)}
       >
         <ThemedView style={styles.queueContainer}>
            <View style={styles.queueHeader}>
                <ThemedText style={styles.queueTitle}>Cola de Reproducción</ThemedText>
                <TouchableOpacity onPress={() => setQueueVisible(false)}>
                    <ThemedText style={styles.doneText}>Listo</ThemedText>
                </TouchableOpacity>
            </View>
            <ScrollView>
                {/* Sección: Siguiente en Cola (Manual) */}
                {state.userQueue.length > 0 && (
                    <View>
                        <View style={styles.sectionHeader}>
                            <ThemedText style={styles.queueSubtitle}>Siguiente en Cola</ThemedText>
                            <TouchableOpacity onPress={() => dispatch(PlayerActions.clearUserQueue())}>
                                <ThemedText style={styles.clearButton}>Limpiar Cola</ThemedText>
                            </TouchableOpacity>
                        </View>
                        {state.userQueue.map((song, index) => (
                            <View key={`user-${song.id}-${index}`} style={styles.queueItem}>
                                <ThemedText style={styles.queueSongTitle}>{song.title}</ThemedText>
                                <ThemedText style={styles.queueArtist}>{song.artist}</ThemedText>
                                <Ionicons name="list" size={16} color="#ccc" />
                            </View>
                        ))}
                    </View>
                )}

                {/* Sección: Más Adelante (Contexto) */}
                {state.contextQueue.length > 0 && (
                    <View style={{marginTop: 20}}>
                        <ThemedText style={styles.queueSubtitle}>Más Adelante</ThemedText>
                        {state.contextQueue.map((song, index) => (
                            <View key={`ctx-${song.id}-${index}`} style={styles.queueItem}>
                                <ThemedText style={styles.queueSongTitle}>{song.title}</ThemedText>
                                <ThemedText style={styles.queueArtist}>{song.artist}</ThemedText>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
         </ThemedView>
       </Modal>

       {/* Options Modal */}
       <OptionModal 
        visible={optionsVisible}
        onClose={() => setOptionsVisible(false)}
        title={state.currentSong.title}
        options={[
            {
                label: 'Agregar a Playlist',
                icon: 'add-circle-outline',
                action: () => {
                     // Placeholder
                }
            },
            {
                label: 'Compartir',
                icon: 'share-outline',
                action: () => {}
            }
        ]}
       />

    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
    backgroundColor: '#fff', 
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: '#ccc',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 30,
    opacity: 0.5,
  },
  albumArtContainer: {
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  albumArt: {
    width: width - 100,
    height: width - 100,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  songInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  songTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
    color: '#000', // Asegurar color negro explícito
  },
  artistName: {
    fontSize: 18,
    color: '#FA2D48',
    fontWeight: '500',
  },
  moreButton: {
    padding: 4,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 20,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -5,
    paddingHorizontal: 2,
  },
  timeText: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 40,
  },
  controlButton: {
    padding: 8,
  },
  playPauseButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  footerIcons: {
      flexDirection: 'row',
      justifyContent: 'center', // Centered since only one icon
      paddingBottom: 20,
  },
  footerIcon: {
      padding: 10,
      backgroundColor: '#F5F5F5',
      borderRadius: 20,
      paddingHorizontal: 20,
  },
  queueContainer: {
      flex: 1,
      backgroundColor: '#fff',
      padding: 20,
  },
  queueHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
      marginTop: 10,
  },
  queueTitle: {
      fontSize: 20,
      fontWeight: 'bold',
  },
  doneText: {
      color: '#FA2D48',
      fontSize: 16,
      fontWeight: '600',
  },
  queueSubtitle: {
      fontSize: 14,
      color: '#888',
      fontWeight: '600',
  },
  sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
  },
  clearButton: {
      color: '#FA2D48',
      fontSize: 14,
      fontWeight: '600',
  },
  queueItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 0.5,
      borderBottomColor: '#eee',
  },
  activeQueueItem: {
      backgroundColor: '#FFF0F5',
  },
  queueSongTitle: {
      fontSize: 16,
      flex: 1,
  },
  queueArtist: {
      fontSize: 14,
      color: '#888',
      marginRight: 10,
  }
});
