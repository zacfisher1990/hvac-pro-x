import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Image
} from 'react-native';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react-native';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  OAuthProvider,
  signInWithCredential,
  GoogleAuthProvider
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, functions } from '../../firebase/firebase';
import { getColors } from '../../constants/theme';
import PasswordRequirements from './PasswordRequirements';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as WebBrowser from 'expo-web-browser';

// Only import Google Auth on Android
let Google = null;
let makeRedirectUri = null;
if (Platform.OS === 'android') {
  Google = require('expo-auth-session/providers/google');
  makeRedirectUri = require('expo-auth-session').makeRedirectUri;
  // Required for Google Auth to work properly
  WebBrowser.maybeCompleteAuthSession();
}

// Google OAuth Client IDs
const GOOGLE_WEB_CLIENT_ID = '878846360709-o1o5l8t1fsmg0chi3bj3lo55h0ktbck2.apps.googleusercontent.com';
const GOOGLE_ANDROID_CLIENT_ID = '878846360709-4qvs980nqgld5g9gphsghoq2k20npvkf.apps.googleusercontent.com';

/**
 * Authentication Form Component
 * Handles both login and signup
 * - Apple Sign-In on iOS
 * - Google Sign-In on Android
 */
const AuthForm = ({ isDarkMode }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [appleAuthAvailable, setAppleAuthAvailable] = useState(false);

  const colors = getColors(isDarkMode);

  // Google Auth setup - Android only
  let request = null;
  let response = null;
  let promptAsync = null;

  if (Platform.OS === 'android' && Google) {
    const redirectUri = makeRedirectUri({
      scheme: 'hvacprox',
      path: 'auth',
    });
    
    [request, response, promptAsync] = Google.useAuthRequest({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      androidClientId: GOOGLE_ANDROID_CLIENT_ID,
      scopes: ['profile', 'email'],
      redirectUri: 'https://auth.expo.io/@YOUR_EXPO_USERNAME/hvac-pro-x',
    });
  }

  // Check if Apple Authentication is available (iOS only)
  useEffect(() => {
    const checkAppleAuth = async () => {
      if (Platform.OS === 'ios') {
        const isAvailable = await AppleAuthentication.isAvailableAsync();
        setAppleAuthAvailable(isAvailable);
      }
    };
    checkAppleAuth();
  }, []);

  // Handle Google Auth response (Android only)
  useEffect(() => {
    if (Platform.OS !== 'android' || !response) return;
    
    if (response?.type === 'success') {
      const { authentication } = response;
      handleGoogleSignIn(authentication.accessToken, authentication.idToken);
    } else if (response?.type === 'error') {
      setError('Google sign-in failed. Please try again.');
      setLoading(false);
    } else if (response?.type === 'cancel' || response?.type === 'dismiss') {
      // User cancelled - reset loading state
      setLoading(false);
    }
  }, [response]);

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

  // Handle Google Sign-In
  const handleGoogleSignIn = async (accessToken, idToken) => {
    setError('');
    setLoading(true);

    try {
      // Create Google credential for Firebase
      const credential = GoogleAuthProvider.credential(idToken, accessToken);
      
      // Sign in to Firebase with Google credential
      const userCredential = await signInWithCredential(auth, credential);
      
      // Check if user document exists, if not create it
      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        // First time sign in - create user document
        const displayName = userCredential.user.displayName || 
          userCredential.user.email?.split('@')[0] || 'User';
        
        await setDoc(userDocRef, {
          email: userCredential.user.email,
          displayName: displayName,
          photoURL: userCredential.user.photoURL || null,
          createdAt: serverTimestamp(),
          authProvider: 'google',
        });

        // Send welcome email for new Google sign-in users
        try {
          if (userCredential.user.email) {
            const sendWelcomeEmail = httpsCallable(functions, 'sendWelcomeEmail');
            await sendWelcomeEmail({ email: userCredential.user.email });
            console.log('✅ Welcome email sent successfully');
          }
        } catch (emailError) {
          console.error('Failed to send welcome email:', emailError);
        }
      }

      setSuccess('Signed in with Google!');

    } catch (err) {
      console.error('Google Sign In Error:', err);
      if (err.code === 'auth/account-exists-with-different-credential') {
        setError('An account already exists with this email using a different sign-in method.');
      } else {
        setError('Failed to sign in with Google. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Trigger Google Sign-In
  const initiateGoogleSignIn = async () => {
    if (!promptAsync) return;
    
    setError('');
    setLoading(true);
    try {
      await promptAsync();
    } catch (err) {
      console.error('Google prompt error:', err);
      setError('Failed to open Google sign-in. Please try again.');
      setLoading(false);
    }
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
        rawNonce: credential.authorizationCode,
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

      setSuccess('Signed in with Apple!');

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
    if (!email.trim()) {
      setError('Please enter your email address first');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('Password reset email sent! Check your inbox.');
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setError('Failed to send reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isLogin) {
        // Sign In
        await signInWithEmailAndPassword(auth, email, password);
        setSuccess('Signed in successfully!');
      } else {
        // Sign Up
        if (!isPasswordValid) {
          setError('Please meet all password requirements');
          setLoading(false);
          return;
        }

        if (!passwordsMatch) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        // Create user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        // Update profile with name
        await updateProfile(userCredential.user, {
          displayName: name,
        });

        // Create user document in Firestore
        const userDocRef = doc(db, 'users', userCredential.user.uid);
        await setDoc(userDocRef, {
          email: email,
          displayName: name,
          createdAt: serverTimestamp(),
          authProvider: 'email',
        });

        // Send welcome email
        try {
          const sendWelcomeEmail = httpsCallable(functions, 'sendWelcomeEmail');
          await sendWelcomeEmail({ email: email });
          console.log('✅ Welcome email sent successfully');
        } catch (emailError) {
          console.error('Failed to send welcome email:', emailError);
        }

        setSuccess('Account created successfully!');
      }
    } catch (err) {
      console.error('Auth Error:', err);
      
      // Handle specific error codes
      switch (err.code) {
        case 'auth/email-already-in-use':
          setError('An account with this email already exists.');
          break;
        case 'auth/invalid-email':
          setError('Please enter a valid email address.');
          break;
        case 'auth/weak-password':
          setError('Password is too weak. Please use a stronger password.');
          break;
        case 'auth/user-not-found':
          setError('No account found with this email.');
          break;
        case 'auth/wrong-password':
          setError('Incorrect password. Please try again.');
          break;
        case 'auth/invalid-credential':
          setError('Invalid email or password. Please check and try again.');
          break;
        case 'auth/too-many-requests':
          setError('Too many attempts. Please try again later.');
          break;
        default:
          setError('An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess('');
    setPassword('');
    setConfirmPassword('');
  };

  const isSubmitDisabled = loading || (!isLogin && (!isPasswordValid || !passwordsMatch));

  // Check if we should show social login buttons
  const showAppleButton = Platform.OS === 'ios' && appleAuthAvailable;
  const showGoogleButton = Platform.OS === 'android';
  const showSocialLogin = showAppleButton || showGoogleButton;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.mainBg }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.card, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              ❄️ HVAC Pro X
            </Text>
            <Text style={[styles.subtitle, { color: colors.subtext }]}>
              {isLogin ? 'Sign in to your account' : 'Create your account'}
            </Text>
          </View>

          {/* Sign in with Apple Button (iOS only) */}
          {showAppleButton && (
            <View style={styles.socialButtonContainer}>
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                buttonStyle={
                  isDarkMode 
                    ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE 
                    : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                }
                cornerRadius={8}
                style={styles.appleButton}
                onPress={handleAppleSignIn}
              />
            </View>
          )}

          {/* Sign in with Google Button (Android only) */}
          {showGoogleButton && (
            <View style={styles.socialButtonContainer}>
              <TouchableOpacity
                style={[
                  styles.googleButton,
                  { 
                    backgroundColor: isDarkMode ? '#ffffff' : '#ffffff',
                    borderColor: colors.border 
                  }
                ]}
                onPress={initiateGoogleSignIn}
                disabled={!request || loading}
                activeOpacity={0.7}
              >
                <Image
                  source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }}
                  style={styles.googleIcon}
                />
                <Text style={styles.googleButtonText}>
                  {loading ? 'Please wait...' : 'Sign in with Google'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Divider */}
          {showSocialLogin && (
            <View style={styles.dividerContainer}>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              <Text style={[styles.dividerText, { color: colors.subtext }]}>or</Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            </View>
          )}

          {/* Error Message */}
          {error ? (
            <View style={styles.errorContainer}>
              <AlertCircle size={18} color="#dc2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Success Message */}
          {success ? (
            <View style={styles.successContainer}>
              <CheckCircle size={18} color="#059669" />
              <Text style={styles.successText}>{success}</Text>
            </View>
          ) : null}

          {/* Name Field (Signup Only) */}
          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Full Name</Text>
              <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
                <User size={18} color={colors.subtext} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="John Doe"
                  placeholderTextColor={colors.subtext}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            </View>
          )}

          {/* Email Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Email</Text>
            <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
              <Mail size={18} color={colors.subtext} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="you@example.com"
                placeholderTextColor={colors.subtext}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>
          </View>

          {/* Password Field */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Password</Text>
            <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
              <Lock size={18} color={colors.subtext} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="••••••••"
                placeholderTextColor={colors.subtext}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                {showPassword ? (
                  <EyeOff size={18} color={colors.subtext} />
                ) : (
                  <Eye size={18} color={colors.subtext} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Forgot Password (Login Only) */}
          {isLogin && (
            <TouchableOpacity style={styles.forgotPassword} onPress={handleForgotPassword}>
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </TouchableOpacity>
          )}

          {/* Confirm Password (Signup Only) */}
          {!isLogin && (
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Confirm Password</Text>
                <View style={[
                  styles.inputContainer,
                  { 
                    borderColor: confirmPassword && !passwordsMatch ? '#ef4444' : colors.border,
                    backgroundColor: colors.inputBg 
                  }
                ]}>
                  <Lock size={18} color={colors.subtext} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.subtext}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeButton}>
                    {showConfirmPassword ? (
                      <EyeOff size={18} color={colors.subtext} />
                    ) : (
                      <Eye size={18} color={colors.subtext} />
                    )}
                  </TouchableOpacity>
                </View>
                {confirmPassword && !passwordsMatch && (
                  <Text style={styles.mismatchText}>Passwords do not match</Text>
                )}
              </View>

              {/* Password Requirements */}
              <PasswordRequirements
                passwordRequirements={passwordRequirements}
                isDarkMode={isDarkMode}
              />
            </>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: isSubmitDisabled ? colors.border : '#2563eb', opacity: isSubmitDisabled ? 0.5 : 1 }
            ]}
            onPress={handleSubmit}
            disabled={isSubmitDisabled}
          >
            <Text style={[styles.submitButtonText, { color: isSubmitDisabled ? colors.subtext : 'white' }]}>
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
            </Text>
          </TouchableOpacity>

          {/* Terms and Privacy Policy (Signup Only) */}
          {!isLogin && (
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

          {/* Toggle Login/Signup */}
          <View style={styles.toggleContainer}>
            <Text style={[styles.toggleText, { color: colors.subtext }]}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
            </Text>
            <TouchableOpacity onPress={toggleMode}>
              <Text style={styles.toggleLink}>
                {isLogin ? 'Sign Up' : 'Sign In'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
  },
  socialButtonContainer: {
    marginBottom: 8,
  },
  appleButton: {
    width: '100%',
    height: 50,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f1f1f',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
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
    padding: 14,
    marginBottom: 16,
    gap: 12,
  },
  errorText: {
    flex: 1,
    color: '#991b1b',
    fontSize: 14,
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    borderWidth: 1,
    borderColor: '#6ee7b7',
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
    gap: 12,
  },
  successText: {
    flex: 1,
    color: '#065f46',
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
    paddingVertical: 12,
    fontSize: 15,
  },
  eyeButton: {
    padding: 8,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 16,
  },
  forgotPasswordText: {
    color: '#2563eb',
    fontSize: 14,
  },
  mismatchText: {
    color: '#ef4444',
    fontSize: 13,
    marginTop: 8,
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
    color: '#2563eb',
    textDecorationLine: 'underline',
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
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default AuthForm;