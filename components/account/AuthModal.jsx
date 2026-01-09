import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Linking
} from 'react-native';
import { GestureHandlerRootView, TouchableOpacity } from 'react-native-gesture-handler';
import { User, Mail, Lock, X, Eye, EyeOff, Check, AlertCircle } from 'lucide-react-native';
import { auth, db, functions } from '../../firebase/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  OAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import * as AppleAuthentication from 'expo-apple-authentication';

const AuthModal = ({ 
  isOpen, 
  onClose, 
  isDarkMode, 
  isRequired = false,
  onSuccess = null, // Callback after successful auth
  message = null,   // Custom message to show in header
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [appleAuthAvailable, setAppleAuthAvailable] = useState(false);

  const colors = {
    bg: isDarkMode ? '#000000' : '#f9fafb',
    cardBg: isDarkMode ? '#0a0a0a' : '#ffffff',
    text: isDarkMode ? '#ffffff' : '#111827',
    subtext: isDarkMode ? '#666666' : '#6b7280',
    border: isDarkMode ? '#1a1a1a' : '#e5e7eb',
    inputBg: isDarkMode ? '#000000' : '#ffffff',
  };

  // Check if Apple Authentication is available (iOS only)
  useEffect(() => {
    const checkAppleAuth = async () => {
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      setAppleAuthAvailable(isAvailable);
    };
    checkAppleAuth();
  }, []);

  // Password validation
  const passwordRequirements = {
    minLength: password.length >= 8,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };

  const isPasswordValid = Object.values(passwordRequirements).every(Boolean);
  const passwordsMatch = password === confirmPassword && confirmPassword !== '';

  // Handle opening URLs
  const openURL = (url) => {
    Linking.openURL(url).catch((err) => console.error('Failed to open URL:', err));
  };

  // Handle Sign in with Apple
  const handleAppleSignIn = async () => {
    setError('');
    setLoading(true);

    try {
      // Request Apple credentials
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      // Create OAuth credential for Firebase
      const provider = new OAuthProvider('apple.com');
      const oAuthCredential = provider.credential({
        idToken: credential.identityToken,
        rawNonce: credential.authorizationCode, // Note: For production, use a proper nonce
      });

      // Sign in to Firebase with Apple credential
      const userCredential = await signInWithCredential(auth, oAuthCredential);
      
      // Check if user document exists, if not create it
      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        // First time sign in - create user document
        const displayName = credential.fullName 
          ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim()
          : userCredential.user.email?.split('@')[0] || 'User';
        
        await setDoc(userDocRef, {
          email: userCredential.user.email || credential.email,
          displayName: displayName,
          createdAt: serverTimestamp(),
          authProvider: 'apple',
        });

        // Send welcome email for new Apple sign-in users
        try {
          const userEmail = userCredential.user.email || credential.email;
          if (userEmail) {
            const sendWelcomeEmail = httpsCallable(functions, 'sendWelcomeEmail');
            await sendWelcomeEmail({ email: userEmail });
            console.log('✅ Welcome email sent successfully');
          }
        } catch (emailError) {
          console.error('Failed to send welcome email:', emailError);
        }
      }

      // Success - close modal (only if not required, otherwise auth state change will handle it)
      if (!isRequired) {
        onClose();
      }
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      } else {
        Alert.alert('Success', 'Signed in with Apple!');
      }

    } catch (err) {
      if (err.code === 'ERR_REQUEST_CANCELED') {
        // User cancelled - do nothing
      } else {
        console.error('Apple Sign In Error:', err);
        setError('Failed to sign in with Apple. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('Password reset email sent! Check your inbox.');
      setTimeout(() => {
        setIsForgotPassword(false);
        setSuccess('');
      }, 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    setError('');
    setSuccess('');

    // Validation
    if (!isPasswordValid) {
      setError('Please meet all password requirements');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      // Create user account
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Save user data to Firestore
      try {
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: email,
          createdAt: serverTimestamp(),
          authProvider: 'email',
        });
      } catch (firestoreError) {
        console.error('Firestore error (non-critical):', firestoreError);
      }

      // Send welcome email
      try {
        const sendWelcomeEmail = httpsCallable(functions, 'sendWelcomeEmail');
        await sendWelcomeEmail({ email: email });
        console.log('✅ Welcome email sent successfully');
      } catch (emailError) {
        // Don't block signup if email fails
        console.error('Failed to send welcome email:', emailError);
      }

      // Success - clear form and close (only if not required)
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      if (!isRequired) {
        onClose();
      }
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      } else {
        Alert.alert('Success', 'Account created! You are now signed in.');
      }

    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Try logging in instead.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password is too weak. Please use a stronger password.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Invalid email address.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setEmail('');
      setPassword('');
      if (!isRequired) {
        onClose();
      }
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
      // When isRequired, the modal will automatically close when auth state changes
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email. Try signing up instead.');
      } else if (err.code === 'auth/wrong-password') {
        setError('Incorrect password. Please try again.');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Invalid email or password. Please try again.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (isForgotPassword) {
      handleForgotPassword();
    } else if (isLogin) {
      handleLogin();
    } else {
      handleSignup();
    }
  };

  const resetAndClose = () => {
    // If login is required, don't allow closing
    if (isRequired) return;
    
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    setIsForgotPassword(false);
    onClose();
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
    setPassword('');
    setConfirmPassword('');
  };

  if (!isOpen) return null;

  // Determine if submit button should be disabled
  const isSubmitDisabled = loading || !email || !password || 
    (!isLogin && !isForgotPassword && (!isPasswordValid || !passwordsMatch));

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={resetAndClose}
    >
      <GestureHandlerRootView style={styles.gestureRoot}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.overlay}
        >
          {/* Backdrop */}
          <Pressable style={styles.backdrop} onPress={resetAndClose} />

          {/* Modal Content */}
          <View style={[styles.modalContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            {/* Close button - only show if not required */}
            {!isRequired && (
              <TouchableOpacity onPress={resetAndClose} style={styles.closeButton} activeOpacity={0.6}>
                <X size={24} color={colors.subtext} />
              </TouchableOpacity>
            )}

            <ScrollView 
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerIcon}>
                  <User size={28} color="#3b82f6" />
                </View>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                  {isForgotPassword ? 'Reset Password' : isLogin ? 'Welcome Back' : 'Create Account'}
                </Text>
                <Text style={[styles.headerSubtitle, { color: colors.subtext }]}>
                  {message ? message : (
                    isForgotPassword 
                      ? "Enter your email and we'll send you a reset link"
                      : isLogin 
                        ? 'Sign in to access your account' 
                        : 'Sign up to save your data and access premium features'
                  )}
                </Text>
              </View>

              {/* Apple Sign In Button - Only show on iOS and not in forgot password mode */}
              {appleAuthAvailable && !isForgotPassword && (
                <>
                  <View style={styles.appleButtonContainer}>
                    <AppleAuthentication.AppleAuthenticationButton
                      buttonType={isLogin 
                        ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN 
                        : AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP
                      }
                      buttonStyle={isDarkMode 
                        ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE 
                        : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                      }
                      cornerRadius={8}
                      style={styles.appleButton}
                      onPress={handleAppleSignIn}
                    />
                  </View>
                  
                  {/* Divider */}
                  <View style={styles.dividerContainer}>
                    <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                    <Text style={[styles.dividerText, { color: colors.subtext }]}>or continue with email</Text>
                    <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                  </View>
                </>
              )}

              {/* Error Message */}
              {error ? (
                <View style={styles.errorContainer}>
                  <AlertCircle size={20} color="#dc2626" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {/* Success Message */}
              {success ? (
                <View style={styles.successContainer}>
                  <Check size={20} color="#059669" />
                  <Text style={styles.successText}>{success}</Text>
                </View>
              ) : null}

              {/* Email Input */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Email</Text>
                <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                  <Mail size={20} color={colors.subtext} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="you@example.com"
                    placeholderTextColor={colors.subtext}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Password Input - Hide for forgot password */}
              {!isForgotPassword && (
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>Password</Text>
                  <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                    <Lock size={20} color={colors.subtext} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="Enter your password"
                      placeholderTextColor={colors.subtext}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity 
                      onPress={() => setShowPassword(!showPassword)} 
                      style={styles.eyeButton}
                      activeOpacity={0.6}
                    >
                      {showPassword ? (
                        <EyeOff size={20} color={colors.subtext} />
                      ) : (
                        <Eye size={20} color={colors.subtext} />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Password Requirements - Signup only */}
              {!isLogin && !isForgotPassword && password.length > 0 && (
                <View style={[styles.requirementsContainer, { backgroundColor: colors.bg, borderColor: colors.border }]}>
                  <Text style={[styles.requirementsTitle, { color: colors.text }]}>Password must have:</Text>
                  {[
                    { key: 'minLength', label: 'At least 8 characters' },
                    { key: 'hasUpperCase', label: 'One uppercase letter' },
                    { key: 'hasLowerCase', label: 'One lowercase letter' },
                    { key: 'hasNumber', label: 'One number' },
                  ].map(({ key, label }) => (
                    <View key={key} style={styles.requirementRow}>
                      <View style={[
                        styles.requirementIndicator,
                        { backgroundColor: passwordRequirements[key] ? '#d1fae5' : '#fee2e2' }
                      ]}>
                        {passwordRequirements[key] ? (
                          <Check size={12} color="#059669" />
                        ) : (
                          <X size={12} color="#dc2626" />
                        )}
                      </View>
                      <Text style={[styles.requirementText, { color: colors.subtext }]}>{label}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Confirm Password - Signup only */}
              {!isLogin && !isForgotPassword && (
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>Confirm Password</Text>
                  <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                    <Lock size={20} color={colors.subtext} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="Confirm your password"
                      placeholderTextColor={colors.subtext}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirmPassword}
                    />
                    <TouchableOpacity 
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)} 
                      style={styles.eyeButton}
                      activeOpacity={0.6}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={20} color={colors.subtext} />
                      ) : (
                        <Eye size={20} color={colors.subtext} />
                      )}
                    </TouchableOpacity>
                  </View>
                  {confirmPassword.length > 0 && (
                    <Text style={passwordsMatch ? styles.passwordMatch : styles.passwordMismatch}>
                      {passwordsMatch ? '✓ Passwords match' : 'Passwords do not match'}
                    </Text>
                  )}
                </View>
              )}

              {/* Forgot Password Link - Login only */}
              {isLogin && !isForgotPassword && (
                <TouchableOpacity onPress={() => setIsForgotPassword(true)} style={styles.forgotPassword} activeOpacity={0.6}>
                  <Text style={styles.forgotPasswordText}>Forgot password?</Text>
                </TouchableOpacity>
              )}

              {/* Submit button */}
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  { backgroundColor: isSubmitDisabled ? colors.border : '#3b82f6' }
                ]}
                onPress={handleSubmit}
                disabled={isSubmitDisabled}
                activeOpacity={0.7}
              >
                <Text style={[styles.submitButtonText, { color: isSubmitDisabled ? colors.subtext : 'white' }]}>
                  {loading ? 'Please wait...' : isForgotPassword ? 'Send Reset Link' : isLogin ? 'Log In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>

              {/* Terms and Privacy Policy (Signup Only) */}
              {!isLogin && !isForgotPassword && (
                <Text style={[styles.termsText, { color: colors.subtext }]}>
                  By signing up, you agree to our{' '}
                  <Text 
                    style={styles.termsLink} 
                    onPress={() => openURL('https://proxtrades.com/terms.html')}
                  >
                    Terms of Service
                  </Text>
                  {' '}and{' '}
                  <Text 
                    style={styles.termsLink} 
                    onPress={() => openURL('https://proxtrades.com/privacy.html')}
                  >
                    Privacy Policy
                  </Text>
                  .
                </Text>
              )}

              {/* Back to login (from forgot password) */}
              {isForgotPassword && (
                <TouchableOpacity
                  onPress={() => {
                    setIsForgotPassword(false);
                    setError('');
                    setSuccess('');
                  }}
                  style={styles.backToLogin}
                  activeOpacity={0.6}
                >
                  <Text style={styles.backToLoginText}>← Back to login</Text>
                </TouchableOpacity>
              )}

              {/* Toggle between login and signup */}
              {!isForgotPassword && (
                <View style={styles.toggleContainer}>
                  <Text style={[styles.toggleText, { color: colors.subtext }]}>
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                  </Text>
                  <TouchableOpacity onPress={toggleMode} activeOpacity={0.6}>
                    <Text style={styles.toggleLink}>{isLogin ? 'Sign up' : 'Log in'}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 450,
    maxHeight: '85%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    position: 'relative',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  appleButtonContainer: {
    marginBottom: 16,
  },
  appleButton: {
    width: '100%',
    height: 50,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 14,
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
    color: '#059669',
    fontSize: 14,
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
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },
  eyeButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requirementsContainer: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  requirementIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requirementText: {
    fontSize: 14,
  },
  passwordMismatch: {
    color: '#ef4444',
    fontSize: 14,
    marginTop: 6,
  },
  passwordMatch: {
    color: '#10b981',
    fontSize: 14,
    marginTop: 6,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#3b82f6',
    fontSize: 14,
  },
  submitButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  termsText: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  termsLink: {
    color: '#3b82f6',
    textDecorationLine: 'underline',
  },
  backToLogin: {
    alignItems: 'center',
  },
  backToLoginText: {
    color: '#3b82f6',
    fontSize: 14,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 14,
  },
  toggleLink: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default AuthModal;