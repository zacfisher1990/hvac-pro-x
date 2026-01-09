import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator
} from 'react-native';
import { TouchableOpacity, GestureHandlerRootView } from 'react-native-gesture-handler';
import { X, AlertTriangle, Trash2, Lock } from 'lucide-react-native';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser
} from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { auth } from '../../firebase/firebase';

const DeleteAccountModal = ({ isOpen, onClose, isDarkMode }) => {
  const user = auth.currentUser;

  const [step, setStep] = useState(1); // 1: Warning, 2: Password Confirmation
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const colors = {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#0a0a0a' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    subtext: isDarkMode ? '#666666' : '#6b7280',
    border: isDarkMode ? '#1a1a1a' : '#e5e7eb',
    inputBg: isDarkMode ? '#000000' : '#ffffff',
  };

  const handleClose = () => {
    if (!loading) {
      setStep(1);
      setPassword('');
      setError('');
      onClose();
    }
  };

  const handlePasswordVerificationAndDelete = async () => {
    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Reauthenticate user
      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, credential);

      // Get functions instance from auth.app
      const functions = getFunctions(auth.app);

      // Call Cloud Function to delete all user data
      const deleteUserData = httpsCallable(functions, 'deleteUserAccount');
      await deleteUserData();

      // Delete the auth user
      await deleteUser(user);

      // Success - user will be logged out automatically
      onClose();
    } catch (err) {
      console.error('Error during account deletion:', err);

      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Incorrect password. Please try again.');
      } else if (err.code === 'auth/requires-recent-login') {
        setError('Session expired. Please close this dialog and try again.');
      } else {
        setError('Failed to delete account. Please try again or contact support.');
      }
      setLoading(false);
    }
  };

  const deletionItems = [
    'All your jobs and job history',
    'All estimates and invoices',
    'All client information',
    'All uploaded photos and documents',
    'Your profile and company information',
    'All app data and settings'
  ];

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <GestureHandlerRootView style={[styles.modalContainer, { backgroundColor: colors.cardBg }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerLeft}>
              <View style={styles.warningIcon}>
                <AlertTriangle size={20} color="#dc2626" />
              </View>
              <Text style={[styles.headerTitle, { color: colors.text }]}>Delete Account</Text>
            </View>
            <TouchableOpacity 
              onPress={handleClose} 
              disabled={loading}
              style={styles.closeButton}
              activeOpacity={0.6}
            >
              <X size={24} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Step 1: Warning */}
            {step === 1 && (
              <>
                <View style={styles.warningBanner}>
                  <Text style={styles.warningTitle}>⚠️ This action cannot be undone</Text>
                  <Text style={styles.warningText}>
                    Deleting your account will permanently remove:
                  </Text>
                </View>

                <View style={styles.itemsList}>
                  {deletionItems.map((item, index) => (
                    <View key={index} style={[styles.itemRow, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f9fafb' }]}>
                      <Trash2 size={18} color="#dc2626" />
                      <Text style={[styles.itemText, { color: colors.text }]}>{item}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.cancelButton, { backgroundColor: colors.border }]}
                    onPress={handleClose}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.cancelButtonText, { color: colors.text }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.continueButton}
                    onPress={() => setStep(2)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.continueButtonText}>Continue</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Step 2: Password Confirmation */}
            {step === 2 && (
              <>
                <Text style={[styles.confirmText, { color: colors.text }]}>
                  To confirm account deletion, please enter your password:
                </Text>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>Password</Text>
                  <View style={[
                    styles.inputContainer,
                    { borderColor: error ? '#dc2626' : colors.border, backgroundColor: colors.inputBg }
                  ]}>
                    <Lock size={18} color={colors.subtext} />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setError('');
                      }}
                      placeholder="Enter your password"
                      placeholderTextColor={colors.subtext}
                      secureTextEntry
                      editable={!loading}
                      autoFocus
                    />
                  </View>
                </View>

                {error ? (
                  <View style={styles.errorContainer}>
                    <AlertTriangle size={16} color="#dc2626" />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[styles.cancelButton, { backgroundColor: colors.border }]}
                    onPress={() => {
                      setStep(1);
                      setPassword('');
                      setError('');
                    }}
                    disabled={loading}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.cancelButtonText, { color: colors.text }]}>Back</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.deleteButton,
                      { opacity: loading || !password.trim() ? 0.5 : 1 }
                    ]}
                    onPress={handlePasswordVerificationAndDelete}
                    disabled={loading || !password.trim()}
                    activeOpacity={0.7}
                  >
                    {loading ? (
                      <View style={styles.buttonContent}>
                        <ActivityIndicator color="white" size="small" />
                      </View>
                    ) : (
                      <View style={styles.buttonContent}>
                        <Text style={styles.deleteButtonText}>Delete My Account</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </GestureHandlerRootView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  modalContainer: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '85%',
    borderRadius: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  warningIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  warningBanner: {
    backgroundColor: '#fef3c7',
    borderWidth: 2,
    borderColor: '#fbbf24',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  warningTitle: {
    color: '#92400e',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  warningText: {
    color: '#92400e',
    fontSize: 14,
    lineHeight: 20,
  },
  itemsList: {
    marginBottom: 24,
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    borderRadius: 8,
  },
  itemText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  confirmText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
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
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: '#dc2626',
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginRight: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  continueButton: {
    flex: 2,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc2626',
    minHeight: 48,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 2,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc2626',
    minHeight: 48,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonContent: {
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default DeleteAccountModal;