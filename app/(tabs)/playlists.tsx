import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MiniPlayer } from '@/features/player/components/MiniPlayer';
import { PlayerActions } from '@/features/player/intent/PlayerIntent';
import { usePlayer } from '@/features/player/view/PlayerContext';

export default function PlaylistsScreen() {
  const { state, dispatch } = usePlayer();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      dispatch(PlayerActions.createPlaylist(newPlaylistName));
      setNewPlaylistName('');
      setIsCreating(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.headerTitleLarge}>Playlists</ThemedText>
          <TouchableOpacity onPress={() => setIsCreating(true)} style={styles.addButton}>
            <Ionicons name="add-circle" size={30} color="#FA2D48" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={state.playlists}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 160 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.playlistItem}>
              <View style={styles.playlistIcon}>
                <Ionicons name="musical-notes" size={24} color="#fff" />
              </View>
              <View style={styles.playlistInfo}>
                <ThemedText style={styles.playlistName}>{item.name}</ThemedText>
                <ThemedText style={styles.playlistCount}>{item.songs.length} canciones</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <ThemedText style={styles.emptyText}>No tienes playlists aún.</ThemedText>
              <TouchableOpacity onPress={() => setIsCreating(true)}>
                <ThemedText style={styles.createLink}>Crear Nueva</ThemedText>
              </TouchableOpacity>
            </View>
          }
        />

        {/* Create Playlist Modal */}
        <Modal visible={isCreating} transparent animationType="fade">
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <ThemedText style={styles.modalTitle}>Nueva Playlist</ThemedText>
                    <TextInput 
                        style={styles.input}
                        placeholder="Nombre de la playlist"
                        value={newPlaylistName}
                        onChangeText={setNewPlaylistName}
                        autoFocus
                    />
                    <View style={styles.modalButtons}>
                        <TouchableOpacity onPress={() => setIsCreating(false)} style={styles.modalBtn}>
                            <ThemedText style={{color: '#FA2D48'}}>Cancelar</ThemedText>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleCreatePlaylist} style={[styles.modalBtn, styles.createBtn]}>
                            <ThemedText style={{color: '#fff', fontWeight: '600'}}>Crear</ThemedText>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>

        <View style={styles.miniPlayerWrapper}>
            <MiniPlayer onPress={() => router.push('/player')} />
        </View>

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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    paddingTop: 30,
  },
  headerTitleLarge: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000', // Forzar negro
  },
  addButton: {
    padding: 5,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
  },
  playlistIcon: {
    width: 50,
    height: 50,
    backgroundColor: '#ccc',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    fontSize: 18,
    fontWeight: '500',
  },
  playlistCount: {
    fontSize: 14,
    color: '#888',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
    marginBottom: 10,
  },
  createLink: {
    fontSize: 16,
    color: '#FA2D48',
    fontWeight: '600',
  },
  modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
  },
  modalContent: {
      width: '80%',
      backgroundColor: '#fff',
      borderRadius: 14,
      padding: 20,
      alignItems: 'center',
  },
  modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 20,
  },
  input: {
      width: '100%',
      borderBottomWidth: 1,
      borderBottomColor: '#ccc',
      paddingVertical: 8,
      marginBottom: 20,
      fontSize: 16,
  },
  modalButtons: {
      flexDirection: 'row',
      width: '100%',
      justifyContent: 'space-between',
  },
  modalBtn: {
      padding: 10,
      flex: 1,
      alignItems: 'center',
  },
  createBtn: {
      backgroundColor: '#FA2D48',
      borderRadius: 8,
      marginLeft: 10,
  },
  miniPlayerWrapper: {
    position: 'absolute',
    bottom: 90, // Adjusted to sit above the Glass Tab Bar (85px)
    left: 0,
    right: 0,
    paddingHorizontal: 10,
  },
});

