import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { PlayerActions } from '../intent/PlayerIntent';
import { usePlayer } from '../view/PlayerContext';

interface MiniPlayerProps {
  onPress: () => void;
}

export function MiniPlayer({ onPress }: MiniPlayerProps) {
  const { state, dispatch, togglePlayPause } = usePlayer();

  if (!state.currentSong) return null;

  const handlePlayPause = () => {
    togglePlayPause();
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.95}>
      <ThemedView style={styles.container}>
        {/* Sombra estilo iOS (simulado con vista interna en Android, shadow en iOS) */}
        
        <View style={styles.content}>
           {/* Thumbnail */}
          <View style={styles.thumbnail}>
            {state.currentSong.albumArt ? (
              <Image 
                source={{ uri: state.currentSong.albumArt }} 
                style={{ width: '100%', height: '100%', borderRadius: 8 }}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="musical-note" size={20} color="#999" />
            )}
          </View>

          {/* Song info */}
          <View style={styles.info}>
            <ThemedText style={styles.title} numberOfLines={1}>
              {state.currentSong.title}
            </ThemedText>
             <ThemedText style={styles.artist} numberOfLines={1}>
              {state.currentSong.artist}
            </ThemedText>
          </View>

          {/* Controls */}
          <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
            <Ionicons
              name={state.isPlaying ? 'pause' : 'play'}
              size={22}
              color="#000"
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => dispatch(PlayerActions.nextSong())}
            style={styles.nextButton}
          >
            <Ionicons name="play-forward" size={22} color="#000" />
          </TouchableOpacity>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 64,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
    marginHorizontal: 8,
    // Sombra estilo Apple Music
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    // Borde sutil
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    height: '100%',
  },
  thumbnail: {
    width: 48,
    height: 48,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
    color: '#000', // Forzar negro
  },
  artist: {
    fontSize: 12,
    color: '#888',
  },
  playButton: {
    padding: 8,
    marginRight: 4,
  },
  nextButton: {
    padding: 8,
  },
});

