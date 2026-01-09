import React, { useState } from 'react';
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Camera, X } from 'lucide-react-native';
// Note: You'll need to install expo-image-picker
// npx expo install expo-image-picker
import * as ImagePicker from 'expo-image-picker';

const PhotoUploader = ({ 
  photos = [], 
  onPhotosChange, 
  maxPhotos = 10,
  isDarkMode,
  colors 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to your photo library to upload photos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const handleSelectPhotos = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    // Check max photos limit
    if (photos.length >= maxPhotos) {
      setError(`Maximum ${maxPhotos} photos allowed`);
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      setLoading(true);
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: maxPhotos - photos.length,
      });

      if (result.canceled) {
        setLoading(false);
        return;
      }

      const newPhotos = result.assets.map(asset => ({
        uri: asset.uri,
        preview: asset.uri,
        name: asset.fileName || `photo_${Date.now()}.jpg`,
        size: asset.fileSize || 0,
        width: asset.width,
        height: asset.height,
        // Mark as needing upload
        needsUpload: true
      }));

      onPhotosChange([...photos, ...newPhotos]);
      setError(null);
    } catch (err) {
      console.error('Error selecting photos:', err);
      setError('Failed to select photos');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow camera access to take photos.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Check max photos limit
    if (photos.length >= maxPhotos) {
      setError(`Maximum ${maxPhotos} photos allowed`);
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      setLoading(true);
      
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
        allowsEditing: false,
      });

      if (result.canceled) {
        setLoading(false);
        return;
      }

      const asset = result.assets[0];
      const newPhoto = {
        uri: asset.uri,
        preview: asset.uri,
        name: asset.fileName || `photo_${Date.now()}.jpg`,
        size: asset.fileSize || 0,
        width: asset.width,
        height: asset.height,
        needsUpload: true
      };

      onPhotosChange([...photos, newPhoto]);
      setError(null);
    } catch (err) {
      console.error('Error taking photo:', err);
      setError('Failed to take photo');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePhoto = (index) => {
    const newPhotos = [...photos];
    newPhotos.splice(index, 1);
    onPhotosChange(newPhotos);
  };

  const showPhotoOptions = () => {
    Alert.alert(
      'Add Photo',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: handleTakePhoto },
        { text: 'Choose from Library', onPress: handleSelectPhotos },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  return (
    <View>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: colors.text }]}>
          Photos
        </Text>
        <Text style={[styles.countLabel, { color: colors.subtext }]}>
          ({photos.length}/{maxPhotos})
        </Text>
      </View>

      {/* Upload Button */}
      {photos.length < maxPhotos && (
        <TouchableOpacity
          onPress={showPhotoOptions}
          disabled={loading}
          style={[
            styles.uploadButton,
            { 
              borderColor: colors.border,
              backgroundColor: colors.bg || colors.mainBg 
            }
          ]}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.text} />
          ) : (
            <>
              <Camera size={20} color={colors.text} />
              <Text style={[styles.uploadText, { color: colors.text }]}>
                Add Photos
              </Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {/* Error Message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      {/* Photo Grid */}
      {photos.length > 0 && (
        <View style={styles.photoGrid}>
          {photos.map((photo, index) => (
            <View
              key={index}
              style={[
                styles.photoItem,
                { 
                  backgroundColor: colors.bg || colors.mainBg,
                  borderColor: colors.border 
                }
              ]}
            >
              <Image
                source={{ uri: photo.url || photo.preview || photo.uri }}
                style={styles.photoImage}
                resizeMode="cover"
              />

              {/* Remove button */}
              <TouchableOpacity
                onPress={() => handleRemovePhoto(index)}
                style={styles.removeButton}
                activeOpacity={0.7}
              >
                <X size={14} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Helper text */}
      {photos.length === 0 && (
        <Text style={[styles.helperText, { color: colors.subtext }]}>
          Photos will be uploaded when you save
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  countLabel: {
    fontSize: 12,
    marginLeft: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 8,
    marginBottom: 12,
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '500',
  },
  errorContainer: {
    padding: 12,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    marginBottom: 12,
  },
  errorText: {
    color: '#991b1b',
    fontSize: 14,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  photoItem: {
    width: 100,
    height: 100,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helperText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 8,
  },
});

export default PhotoUploader;