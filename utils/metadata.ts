import { searchSongMetadata } from './itunes';

// @ts-ignore
const jsmediatags = require('jsmediatags/dist/jsmediatags.min.js');

export interface SongMetadata {
  title: string;
  artist: string;
  album?: string;
  duration?: number;
  artwork?: string;
}

export async function extractMetadata(uri: string, filename: string): Promise<SongMetadata> {
  // 1. Estrategia Preferida: Buscar en iTunes por nombre de archivo
  // Esto da la mejor calidad de metadatos (Cover HD, nombres oficiales).
  const cleanName = filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
  const onlineData = await searchSongMetadata(cleanName);

  if (onlineData) {
      return {
          title: onlineData.title,
          artist: onlineData.artist,
          album: onlineData.album,
          artwork: onlineData.artwork,
          duration: 0
      };
  }

  // 2. Estrategia de Respaldo: Intentar leer ID3 tags locales (Fallible en Expo Go pero útil)
  // Si iTunes falla, intentamos leer el archivo localmente.
  console.log("iTunes search failed, attempting local read for:", filename);
  
  try {
      const localData = await readLocalTags(uri);
      if (localData) {
          return {
              title: localData.title || cleanName,
              artist: localData.artist || 'Desconocido',
              album: localData.album,
              artwork: localData.artwork, // Puede ser undefined
              duration: 0
          };
      }
  } catch (e) {
      console.log("Local tag read failed:", e);
  }

  // 3. Fallback Final: Usar nombre de archivo
  return {
    title: cleanName,
    artist: 'Desconocido',
  };
}

async function readLocalTags(uri: string): Promise<Partial<SongMetadata> | null> {
    return new Promise(async (resolve) => {
        // En React Native con Expo Go, jsmediatags necesita un truco.
        // Intentamos pasar la URI directamente.
        // Si falla, no hay mucho que hacer sin 'expo-file-system' (que da error en SDK 54).
        // Probamos leer con fetch -> blob, que es estándar web y soportado en RN moderno.
        
        try {
            const response = await fetch(uri);
            const blob = await response.blob();
            
            // jsmediatags soporta Blobs
            new jsmediatags.Reader(blob)
                .setTagsToRead(["title", "artist", "picture", "album"])
                .read({
                    onSuccess: (tag: any) => {
                        const tags = tag.tags;
                        let artworkBase64 = undefined;
                        
                        if (tags.picture) {
                            const { data, format } = tags.picture;
                            let base64String = "";
                            for (let i = 0; i < data.length; i++) {
                                base64String += String.fromCharCode(data[i]);
                            }
                            artworkBase64 = `data:${format};base64,${btoa(base64String)}`;
                        }
                        
                        resolve({
                            title: tags.title,
                            artist: tags.artist,
                            album: tags.album,
                            artwork: artworkBase64
                        });
                    },
                    onError: (error: any) => {
                        console.log("jsmediatags blob error:", error);
                        resolve(null);
                    }
                });
        } catch (e) {
            console.log("Fetch blob failed:", e);
            resolve(null);
        }
    });
}

function btoa(input: string) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let str = input;
  let output = '';

  for (let block = 0, charCode, i = 0, map = chars;
  str.charAt(i | 0) || (map = '=', i % 1);
  output += map.charAt(63 & block >> 8 - i % 1 * 8)) {
    charCode = str.charCodeAt(i += 3/4);
    if (charCode > 0xFF) {
      // throw new Error("'btoa' failed"); // Ignore errors for robustness
      return '';
    }
    block = block << 8 | charCode;
  }
  return output;
}
