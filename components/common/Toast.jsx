import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Animated,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { CheckCircle, XCircle, AlertCircle, Info, Clock, Square } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const Toast = ({ 
  message, 
  type = 'success', 
  onClose, 
  duration = 3000,
  isDarkMode = false 
}) => {
  const slideAnim = useRef(new Animated.Value(100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slide up animation
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto close timer
    if (duration) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const getToastStyles = () => {
    switch (type) {
      case 'saving':
        return {
          bg: isDarkMode ? '#1e3a8a' : '#dbeafe',
          border: isDarkMode ? '#1e40af' : '#3b82f6',
          text: isDarkMode ? '#bfdbfe' : '#1e3a8a',
          Icon: null, // We'll use ActivityIndicator instead
          isLoading: true
        };
      case 'clock-in':
        return {
          bg: isDarkMode ? '#065f46' : '#d1fae5',
          border: isDarkMode ? '#047857' : '#10b981',
          text: isDarkMode ? '#d1fae5' : '#065f46',
          Icon: Clock
        };
      case 'clock-out':
        return {
          bg: isDarkMode ? '#7f1d1d' : '#fee2e2',
          border: isDarkMode ? '#991b1b' : '#ef4444',
          text: isDarkMode ? '#fecaca' : '#7f1d1d',
          Icon: Square
        };
      case 'success':
        return {
          bg: isDarkMode ? '#065f46' : '#d1fae5',
          border: isDarkMode ? '#047857' : '#10b981',
          text: isDarkMode ? '#d1fae5' : '#065f46',
          Icon: CheckCircle
        };
      case 'error':
        return {
          bg: isDarkMode ? '#7f1d1d' : '#fee2e2',
          border: isDarkMode ? '#991b1b' : '#ef4444',
          text: isDarkMode ? '#fecaca' : '#7f1d1d',
          Icon: XCircle
        };
      case 'warning':
        return {
          bg: isDarkMode ? '#78350f' : '#fef3c7',
          border: isDarkMode ? '#92400e' : '#f59e0b',
          text: isDarkMode ? '#fde68a' : '#78350f',
          Icon: AlertCircle
        };
      case 'info':
        return {
          bg: isDarkMode ? '#1e3a8a' : '#dbeafe',
          border: isDarkMode ? '#1e40af' : '#3b82f6',
          text: isDarkMode ? '#bfdbfe' : '#1e3a8a',
          Icon: Info
        };
      default:
        return {
          bg: isDarkMode ? '#065f46' : '#d1fae5',
          border: isDarkMode ? '#047857' : '#10b981',
          text: isDarkMode ? '#d1fae5' : '#065f46',
          Icon: CheckCircle
        };
    }
  };

  const toastStyles = getToastStyles();
  const Icon = toastStyles.Icon;
  const isLoading = toastStyles.isLoading;

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        }
      ]}
    >
      <View 
        style={[
          styles.toast, 
          { 
            backgroundColor: toastStyles.bg,
            borderColor: toastStyles.border,
          }
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={toastStyles.text} />
        ) : (
          Icon && <Icon size={20} color={toastStyles.text} />
        )}
        <Text style={[styles.message, { color: toastStyles.text }]}>
          {message}
        </Text>
        {!isLoading && (
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeButton}
            activeOpacity={0.7}
          >
            <XCircle size={18} color={toastStyles.text} />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 96,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 9999,
  },
  toast: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  closeButton: {
    padding: 4,
  },
});

export default Toast;