import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  ScrollView,
  Image,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ActivityIndicator
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { X, Camera, User, Mail, Phone, Briefcase, FileText, AlertCircle, CheckCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { getAuth, updateProfile } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db, storage } from '../../firebase/firebase';
import PaymentMethodsSection from './PaymentMethodsSection';

const EditProfile = ({ isOpen, onClose, isDarkMode, userData, onUpdate }) => {
  const auth = getAuth();
  const user = auth.currentUser;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    phone: '',
    company: '',
    licenseNumber: '',
    paymentMethods: []
  });

  const [photoUri, setPhotoUri] = useState(null);
  const [logoUri, setLogoUri] = useState(null);

  const colors = {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#0a0a0a' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    subtext: isDarkMode ? '#666666' : '#6b7280',
    border: isDarkMode ? '#1a1a1a' : '#e5e7eb',
    inputBg: isDarkMode ? '#000000' : '#ffffff',
  };

  // Load user data on mount
  useEffect(() => {
    const loadUserData = async () => {
      if (!user) return;

      try {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const data = userDoc.data();
          setFormData({
            displayName: user.displayName || data.displayName || '',
            email: user.email || '',
            phone: data.phone || '',
            company: data.company || '',
            licenseNumber: data.licenseNumber || '',
            paymentMethods: data.paymentMethods || []
          });
          setLogoUri(data.companyLogo || null);
        } else {
          setFormData({
            displayName: user.displayName || '',
            email: user.email || '',
            phone: '',
            company: '',
            licenseNumber: '',
            paymentMethods: []
          });
        }

        setPhotoUri(user.photoURL || null);
      } catch (err) {
        console.error('Error loading user data:', err);
      }
    };

    if (isOpen) {
      loadUserData();
    }
  }, [isOpen, user]);

  const handleChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePaymentMethodsChange = (methods) => {
    setFormData(prev => ({
      ...prev,
      paymentMethods: methods
    }));
  };

  const pickImage = async (type) => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === 'photo' ? [1, 1] : [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      if (type === 'photo') {
        setPhotoUri(result.assets[0].uri);
      } else {
        setLogoUri(result.assets[0].uri);
      }
    }
  };

  const uploadImage = async (uri, path) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (err) {
      console.error('Error uploading image:', err);
      throw err;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let photoURL = user.photoURL;
      let companyLogoURL = userData?.companyLogo || null;

      // Upload new profile photo if changed
      if (photoUri && photoUri !== user.photoURL) {
        photoURL = await uploadImage(photoUri, `profile-photos/${user.uid}`);
        await updateProfile(user, { photoURL });
      }

      // Upload new logo if changed
      if (logoUri && logoUri !== userData?.companyLogo) {
        companyLogoURL = await uploadImage(logoUri, `company-logos/${user.uid}`);
      }

      // Update display name in auth
      if (formData.displayName !== user.displayName) {
        await updateProfile(user, { displayName: formData.displayName });
      }

      // Update Firestore
      const userDocRef = doc(db, 'users', user.uid);
      const updateData = {
        displayName: formData.displayName,
        phone: formData.phone,
        company: formData.company,
        licenseNumber: formData.licenseNumber,
        paymentMethods: formData.paymentMethods,
        companyLogo: companyLogoURL,
        photoURL: photoURL,
        updatedAt: new Date().toISOString()
      };

      await updateDoc(userDocRef, updateData);

      setSuccess('Profile updated successfully!');

      if (onUpdate) {
        onUpdate(updateData);
      }

      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={[styles.modalContainer, { backgroundColor: colors.cardBg }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Edit Profile</Text>
            <TouchableOpacity 
              onPress={onClose} 
              disabled={loading}
              style={styles.closeButton}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <X size={24} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Profile Photo */}
            <View style={styles.photoSection}>
              <TouchableOpacity onPress={() => pickImage('photo')} disabled={loading}>
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={styles.profilePhoto} />
                ) : (
                  <View style={[styles.photoPlaceholder, { backgroundColor: colors.border }]}>
                    <Camera size={32} color={colors.subtext} />
                  </View>
                )}
                <View style={styles.cameraOverlay}>
                  <Camera size={16} color="white" />
                </View>
              </TouchableOpacity>
              <Text style={[styles.photoHint, { color: colors.subtext }]}>
                Tap to change photo
              </Text>
            </View>

            {/* Display Name */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Full Name</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                <User size={18} color={colors.subtext} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.displayName}
                  onChangeText={(value) => handleChange('displayName', value)}
                  placeholder="Your full name"
                  placeholderTextColor={colors.subtext}
                  editable={!loading}
                />
              </View>
            </View>

            {/* Email (read-only) */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: isDarkMode ? '#1a1a1a' : '#f3f4f6' }]}>
                <Mail size={18} color={colors.subtext} />
                <TextInput
                  style={[styles.input, { color: colors.subtext }]}
                  value={formData.email}
                  editable={false}
                />
              </View>
            </View>

            {/* Phone */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Phone Number</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                <Phone size={18} color={colors.subtext} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.phone}
                  onChangeText={(value) => handleChange('phone', value)}
                  placeholder="(555) 123-4567"
                  placeholderTextColor={colors.subtext}
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </View>
            </View>

            {/* Company */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Company Name</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                <Briefcase size={18} color={colors.subtext} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.company}
                  onChangeText={(value) => handleChange('company', value)}
                  placeholder="Your Electrical Company"
                  placeholderTextColor={colors.subtext}
                  editable={!loading}
                />
              </View>
            </View>

            {/* Company Logo */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Company Logo (Optional)</Text>
              <View style={[styles.logoSection, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                {logoUri ? (
                  <Image source={{ uri: logoUri }} style={styles.logoImage} resizeMode="contain" />
                ) : (
                  <View style={[styles.logoPlaceholder, { borderColor: colors.border }]}>
                    <Briefcase size={32} color={colors.subtext} />
                  </View>
                )}
                <View style={styles.logoActions}>
                  <TouchableOpacity
                    style={styles.logoButton}
                    onPress={() => pickImage('logo')}
                    disabled={loading}
                  >
                    <Text style={styles.logoButtonText}>
                      {logoUri ? 'Change Logo' : 'Upload Logo'}
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.logoHint, { color: colors.subtext }]}>
                    PNG, JPG up to 5MB
                  </Text>
                </View>
              </View>
            </View>

            {/* License Number */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>HVAC License #</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                <FileText size={18} color={colors.subtext} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.licenseNumber}
                  onChangeText={(value) => handleChange('licenseNumber', value)}
                  placeholder="OR-12345 or UT-67890"
                  placeholderTextColor={colors.subtext}
                  editable={!loading}
                />
              </View>
            </View>

            {/* Payment Methods */}
            <PaymentMethodsSection
              paymentMethods={formData.paymentMethods}
              onChange={handlePaymentMethodsChange}
              isDarkMode={isDarkMode}
              colors={colors}
            />

            {/* Error/Success Messages */}
            {error ? (
              <View style={styles.errorContainer}>
                <AlertCircle size={16} color="#dc2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {success ? (
              <View style={styles.successContainer}>
                <CheckCircle size={16} color="#047857" />
                <Text style={styles.successText}>{success}</Text>
              </View>
            ) : null}

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.cancelButton, { backgroundColor: colors.border }]}
                onPress={onClose}
                disabled={loading}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  { backgroundColor: loading || !formData.displayName ? colors.border : '#2563eb' }
                ]}
                onPress={handleSubmit}
                disabled={loading || !formData.displayName}
              >
                {loading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  modalContainer: {
    maxHeight: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    padding: 20,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#2563eb',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoHint: {
    marginTop: 8,
    fontSize: 13,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  logoImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: 'white',
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoActions: {
    flex: 1,
  },
  logoButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  logoButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  logoHint: {
    marginTop: 8,
    fontSize: 12,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: '#dc2626',
    fontSize: 14,
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    borderWidth: 1,
    borderColor: '#6ee7b7',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  successText: {
    flex: 1,
    color: '#047857',
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EditProfile;