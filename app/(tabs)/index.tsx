import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OptionModal } from '@/components/OptionModal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MiniPlayer } from '@/features/player/components/MiniPlayer';
import { SongListItem } from '@/features/player/components/SongListItem';
import { PlayerActions } from '@/features/player/intent/PlayerIntent';
import { Song } from '@/features/player/model/PlayerState';
import { usePlayer } from '@/features/player/view/PlayerContext';
import { extractMetadata } from '@/utils/metadata';

export default function HomeScreen() {
  const { state, dispatch } = usePlayer();
  const router = useRouter();
  
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleSongPress = (song: typeof state.songs[0], index: number) => {
    dispatch(PlayerActions.playSong(song, index));
  };

  const handleMorePress = (song: Song) => {
    setSelectedSong(song);
    setModalVisible(true);
  };

  const handlePlayAll = (shuffle: boolean) => {
    dispatch(PlayerActions.playAll(shuffle));
  };

  const handleImportMusic = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['audio/mpeg', 'audio/flac', 'audio/x-aiff', 'audio/mp4', 'audio/x-m4a'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        // Extract metadata using the original filename
        const metadata = await extractMetadata(file.uri, file.name);

        const newSong: Song = {
          id: Date.now().toString(),
          title: metadata.title,
          artist: metadata.artist,
          duration: metadata.duration || 0,
          albumArt: metadata.artwork, 
          uri: file.uri,
        };
        
        dispatch(PlayerActions.importSong(newSong));
      }
    } catch (err) {
      console.log('Error importando:', err);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        
        <View style={styles.header}>
          <ThemedText style={styles.headerTitleLarge}>Biblioteca</ThemedText>
          <TouchableOpacity onPress={handleImportMusic} style={styles.importButton}>
            <ThemedText style={styles.importButtonText}>Importar</ThemedText>
          </TouchableOpacity>
        </View>

        <FlatList
          data={state.songs}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <ThemedText style={styles.sectionTitle}>Canciones</ThemedText>
              <View style={styles.playButtonsContainer}>
                 <TouchableOpacity 
                    style={styles.playAllBtn}
                    onPress={() => handlePlayAll(false)}
                 >
                    <Ionicons name="play-sharp" size={20} color="#FA2D48" />
                    <ThemedText style={styles.btnText}>Reproducir</ThemedText>
                 </TouchableOpacity>
                 <TouchableOpacity 
                    style={styles.shuffleBtn}
                    onPress={() => handlePlayAll(true)}
                 >
                    <Ionicons name="shuffle" size={20} color="#FA2D48" />
                    <ThemedText style={styles.btnText}>Aleatorio</ThemedText>
                 </TouchableOpacity>
              </View>
            </View>
          }
          renderItem={({ item, index }) => (
            <SongListItem
              song={item}
              isPlaying={state.currentSong?.id === item.id}
              onPress={() => handleSongPress(item, index)}
              onMorePress={() => handleMorePress(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
        />

        <View style={styles.miniPlayerWrapper}>
            <MiniPlayer onPress={() => router.push('/player')} />
        </View>

        <OptionModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            title={selectedSong?.title}
            options={[
                {
                    label: 'Agregar a la Cola',
                    icon: 'list',
                    action: () => {
                        if(selectedSong) dispatch(PlayerActions.addToQueue(selectedSong));
                    }
                },
                {
                    label: 'Agregar a Playlist',
                    icon: 'add-circle-outline',
                    action: () => {
                        if(selectedSong && state.playlists.length > 0) {
                            Alert.alert("Funcionalidad", "Para agregar a playlist, ve a la pestaña Playlists.");
                         } else {
                            Alert.alert("Playlists", "No tienes playlists creadas.");
                         }
                    }
                },
                {
                    label: 'Eliminar de Biblioteca',
                    icon: 'trash-outline',
                    color: '#FF3B30',
                    action: () => {
                        if (selectedSong) {
                            Alert.alert(
                                "Eliminar Canción",
                                "¿Estás seguro de que quieres eliminar esta canción?",
                                [
                                    { text: "Cancelar", style: "cancel" },
                                    { 
                                        text: "Eliminar", 
                                        style: "destructive",
                                        onPress: () => {
                                            dispatch(PlayerActions.deleteSong(selectedSong.id));
                                            setModalVisible(false);
                                        }
                                    }
                                ]
                            );
                        }
                    }
                }
            ]}
        />

      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 10,
    paddingTop: 30,
  },
  headerTitleLarge: {
    fontSize: 34,
    fontWeight: 'bold',
    letterSpacing: -0.5,
    color: '#000', // Forzar negro
  },
  importButton: {
    marginBottom: 6,
  },
  importButtonText: {
    color: '#FA2D48',
    fontSize: 17,
    fontWeight: '500',
  },
  listHeader: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 15,
    color: '#000', // Forzar negro
  },
  playButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
    marginBottom: 10,
  },
  playAllBtn: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  shuffleBtn: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  btnText: {
    color: '#FA2D48',
    fontWeight: '600',
    fontSize: 16,
  },
  listContent: {
    paddingBottom: 160, // Increased to account for higher MiniPlayer + TabBar
  },
  miniPlayerWrapper: {
    position: 'absolute',
    bottom: 90, // Adjusted to sit above the Glass Tab Bar (85px)
    left: 0,
    right: 0,
    paddingHorizontal: 10,
  },
});
