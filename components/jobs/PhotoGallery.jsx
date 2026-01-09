import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { Image } from 'expo-image';

// This component ONLY renders the thumbnail grid
// Fullscreen viewing is handled by parent via onOpenFullscreen callback
const PhotoGallery = ({ 
  photos = [], 
  compact = false,
  maxVisible = 4,
  isDarkMode,
  colors,
  onOpenFullscreen // NEW: callback to parent
}) => {
  if (!photos || photos.length === 0) return null;

  const visiblePhotos = compact ? photos.slice(0, maxVisible) : photos;
  const remainingCount = photos.length - maxVisible;
  const itemSize = compact ? 60 : 100;
  const gap = compact ? 6 : 8;

  const handlePhotoPress = (index) => {
    if (onOpenFullscreen) {
      onOpenFullscreen(photos, index);
    }
  };

  return (
    <View style={[styles.gridContainer, { marginTop: compact ? 8 : 0 }]}>
      {visiblePhotos.map((photo, index) => {
        const isLastVisible = compact && index === maxVisible - 1 && remainingCount > 0;
        
        return (
          <TouchableOpacity
            key={index}
            onPress={() => handlePhotoPress(index)}
            activeOpacity={0.7}
            style={[
              styles.photoItem,
              {
                width: itemSize,
                height: itemSize,
                backgroundColor: colors.bg || colors.mainBg,
                borderColor: colors.border,
                marginRight: gap,
                marginBottom: gap,
              }
            ]}
          >
            <Image
              source={{ uri: photo.url || photo.preview }}
              style={styles.photoImage}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
            
            {isLastVisible && (
              <View style={styles.remainingOverlay}>
                <Text style={styles.remainingText}>+{remainingCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  photoItem: {
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  remainingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  remainingText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default PhotoGallery;
