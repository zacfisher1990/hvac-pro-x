import React from 'react';
import { 
  View, 
  Text, 
  Modal,
  StyleSheet,
  Dimensions,
  SafeAreaView
} from 'react-native';
import { GestureHandlerRootView, TouchableOpacity } from 'react-native-gesture-handler';
import { Image } from 'expo-image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Standalone fullscreen photo modal - rendered at TOP LEVEL of app
// This avoids touch issues caused by deeply nested modals
const PhotoFullscreenModal = ({ 
  visible,
  photos = [],
  initialIndex = 0,
  onClose 
}) => {
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex);

  // Reset index when modal opens with new photos
  React.useEffect(() => {
    if (visible) {
      setCurrentIndex(initialIndex);
    }
  }, [visible, initialIndex]);

  if (!visible || !photos || photos.length === 0) return null;

  const currentPhoto = photos[currentIndex];
  const currentImageUrl = currentPhoto?.url || currentPhoto?.preview;

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaView style={styles.container}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <View style={styles.spacer} />
            
            <View style={styles.counterBox}>
              <Text style={styles.counterText}>
                {currentIndex + 1} / {photos.length}
              </Text>
            </View>
            
            <TouchableOpacity 
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.6}
            >
              <X size={28} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Middle section with image and nav */}
          <View style={styles.middleSection}>
            {/* Left nav */}
            {photos.length > 1 && (
              <TouchableOpacity 
                onPress={goToPrevious}
                style={styles.navButton}
                activeOpacity={0.6}
              >
                <ChevronLeft size={36} color="#ffffff" />
              </TouchableOpacity>
            )}

            {/* Image */}
            <View style={styles.imageContainer}>
              {currentImageUrl && (
                <Image
                  source={{ uri: currentImageUrl }}
                  style={styles.fullscreenImage}
                  contentFit="contain"
                  cachePolicy="memory-disk"
                />
              )}
            </View>

            {/* Right nav */}
            {photos.length > 1 && (
              <TouchableOpacity 
                onPress={goToNext}
                style={styles.navButton}
                activeOpacity={0.6}
              >
                <ChevronRight size={36} color="#ffffff" />
              </TouchableOpacity>
            )}
          </View>

          {/* Bottom bar with photo name */}
          <View style={styles.bottomBar}>
            {currentPhoto?.name && (
              <Text style={styles.photoName} numberOfLines={1}>
                {currentPhoto.name}
              </Text>
            )}
          </View>
        </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 70,
  },
  spacer: {
    width: 56,
  },
  counterBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  counterText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  navButton: {
    width: 60,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    marginHorizontal: 8,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '100%',
    height: '100%',
  },
  bottomBar: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  photoName: {
    color: '#ffffff',
    fontSize: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
});

export default PhotoFullscreenModal;