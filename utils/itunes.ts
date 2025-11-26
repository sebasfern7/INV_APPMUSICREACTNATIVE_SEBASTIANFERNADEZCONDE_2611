export interface iTunesMetadata {
  title: string;
  artist: string;
  album: string;
  artwork: string;
}

export async function searchSongMetadata(query: string): Promise<iTunesMetadata | null> {
  try {
    // 1. Intento Principal: Búsqueda exacta
    const cleanQuery = query.replace(/\.[^/.]+$/, "")
                            .replace(/[-_]/g, " ")
                            .trim();

    console.log(`Searching iTunes for: "${cleanQuery}"`);

    let data = await performSearch(cleanQuery);
    
    // 2. Intento Secundario: Si falla, y tiene guion "Artist - Title", probar solo el Title
    if (!data && cleanQuery.includes(' ')) {
        // Asumir formato "Artist - Title" o "Title - Artist" -> probar segmentos
        // Esto es rudimentario pero ayuda si el nombre es complejo
        // Ej: "The Weeknd - Blinding Lights" -> probar buscar solo "Blinding Lights"
        // Pero esto puede dar falsos positivos. Mejor:
        // Si la query es muy larga, probemos los primeros 3 palabras.
        
        // Fallback simple: Si no hay resultados, probemos buscar menos específico si hay muchas palabras
        // O simplemente devolver null para intentar lectura local.
        // Por ahora, solo el intento principal es seguro.
        console.log("No results found for exact match.");
    }

    if (data) return data;

  } catch (error) {
    console.warn("iTunes API Search failed:", error);
  }
  return null;
}

async function performSearch(term: string): Promise<iTunesMetadata | null> {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&limit=1`
    );
    if (!response.ok) return null;
    const json = await response.json();
    
    if (json.resultCount > 0) {
      const track = json.results[0];
      console.log("Match found:", track.trackName, "-", track.artistName);
      const highResArtwork = track.artworkUrl100.replace('100x100', '600x600');
      console.log("Artwork URL:", highResArtwork);
      return {
        title: track.trackName,
        artist: track.artistName,
        album: track.collectionName,
        artwork: highResArtwork,
      };
    }
    return null;
}
