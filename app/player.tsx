import { PlayerControls } from '@/features/player/components/PlayerControls';
import { useRouter } from 'expo-router';
import { SafeAreaView, StyleSheet, TouchableOpacity, View } from 'react-native';

export default function PlayerScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Header for Modal */}
      <View style={styles.header}>
         <View style={styles.grabber} />
         <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
            {/* Invisible touch area or specific icon if desired */}
         </TouchableOpacity>
      </View>
      <PlayerControls />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
  },
  grabber: {
      width: 40,
      height: 5,
      backgroundColor: '#E0E0E0',
      borderRadius: 3,
  },
  closeButton: {
      position: 'absolute',
      right: 20,
      top: 10,
  }
});

