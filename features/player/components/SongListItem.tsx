import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Song } from '../model/PlayerState';

interface SongListItemProps {
  song: Song;
  isPlaying: boolean;
  onPress: () => void;
  onMorePress: () => void;
}

export function SongListItem({ song, isPlaying, onPress, onMorePress }: SongListItemProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <ThemedView style={[styles.container, isPlaying && styles.playing]}>
        {/* Thumbnail placeholder */}
        <View style={styles.thumbnail}>
          {song.albumArt ? (
            <Image 
              source={{ uri: song.albumArt }} 
              style={{ width: '100%', height: '100%', borderRadius: 6 }}
              resizeMode="cover"
            />
          ) : (
            <Ionicons name="musical-note" size={20} color="#999" />
          )}
        </View>
        
        {/* Song info */}
        <View style={styles.info}>
          <ThemedText style={styles.title} numberOfLines={1}>
            {song.title}
          </ThemedText>
          <ThemedText style={styles.artist} numberOfLines={1}>
            {song.artist}
          </ThemedText>
        </View>
        
        {/* More options button instead of Add */}
        <TouchableOpacity onPress={onMorePress} style={styles.moreButton}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#FA2D48" />
        </TouchableOpacity>
      </ThemedView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.03)',
    backgroundColor: '#fff',
  },
  playing: {
    backgroundColor: 'rgba(250, 45, 72, 0.05)',
  },
  thumbnail: {
    width: 42,
    height: 42,
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
    color: '#000', // Forzar negro
  },
  artist: {
    fontSize: 13,
    color: '#888',
  },
  moreButton: {
    padding: 10,
  },
});
