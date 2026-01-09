import {
  ChevronLeft,
  Clock,
  ExternalLink,
  FileText,
  Mail,
  Menu,
  Moon,
  Settings,
  Shield,
  Sun,
  User
} from 'lucide-react-native';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getColors } from '../../constants/theme';
import { getPendingInvitationCount } from '../invitations/invitationService';

// Export header height for use in layouts
// This should match headerContent height (minHeight 48 + paddingVertical 8*2 = 64, but minHeight wins)
// Actual content height is ~56px (48 minHeight + some internal padding)
export const HEADER_HEIGHT = 56;

// Minimum touch target size (Apple recommends 44x44)
const TOUCH_TARGET_SIZE = 48;
const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

const Header = React.memo(({ 
  headerInfo, 
  isDarkMode, 
  showMenu, 
  setShowMenu, 
  onNavigate, 
  setIsDarkMode,
  clockedInJob
}) => {
  const insets = useSafeAreaInsets();
  const [invitationCount, setInvitationCount] = useState(0);
  const [showSettingsSubmenu, setShowSettingsSubmenu] = useState(false);
  const HeaderIcon = headerInfo?.icon;
  const themeColors = getColors(isDarkMode);

  const headerBgColor = useMemo(() => 
    clockedInJob 
      ? '#9f1239'
      : (isDarkMode ? '#1a1a1a' : themeColors.blue),
    [clockedInJob, isDarkMode, themeColors.blue]
  );

  // Memoize styles to prevent recreation every render
  const styles = useMemo(
    () => getStyles(isDarkMode, headerBgColor, insets),
    [isDarkMode, headerBgColor, insets]
  );

  // Load invitation count
  useEffect(() => {
    const loadInvitationCount = async () => {
      try {
        const count = await getPendingInvitationCount();
        setInvitationCount(count);
      } catch (error) {
        console.error('Error loading invitation count:', error);
      }
    };

    loadInvitationCount();
    const interval = setInterval(loadInvitationCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Reset submenu when main menu closes
  useEffect(() => {
    if (!showMenu) {
      setShowSettingsSubmenu(false);
    }
  }, [showMenu]);

  const showBackButton = headerInfo?.showBackButton && headerInfo?.onBack;

  const openLink = useCallback(async (url) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening link:', error);
    }
    setShowMenu(false);
    setShowSettingsSubmenu(false);
  }, [setShowMenu]);

  const handleMenuPress = useCallback(() => {
    setShowMenu(prev => !prev);
  }, [setShowMenu]);

  const closeMenu = useCallback(() => {
    setShowMenu(false);
  }, [setShowMenu]);

  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.safeAreaBackground, { height: insets.top }]} />
        
        <View style={styles.headerContent}>
          {/* Left side */}
          <View style={styles.leftSection}>
            {showBackButton ? (
              <TouchableOpacity 
                onPress={headerInfo.onBack}
                style={styles.backButton}
                activeOpacity={0.6}
                hitSlop={HIT_SLOP}
              >
                <ChevronLeft size={24} color="#ffffff" />
                <Text style={styles.backButtonText}>Tools</Text>
              </TouchableOpacity>
            ) : (
              HeaderIcon && (
                <HeaderIcon size={20} color="#ffffff" strokeWidth={2} />
              )
            )}
            <View style={styles.titleContainer}>
              {!showBackButton && (
                <Text style={styles.title} numberOfLines={1}>
                  {headerInfo?.title || 'App'}
                </Text>
              )}
              {clockedInJob && !showBackButton && (
                <View style={styles.clockedInContainer}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.clockedInLabel}>CLOCKED IN</Text>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.clockedInJobTitle} numberOfLines={1}>
                    {clockedInJob.title}
                  </Text>
                </View>
              )}
            </View>
          </View>
          
          {/* Center */}
          {showBackButton && (
            <View style={styles.centerSection}>
              <Text style={styles.calculatorTitle} numberOfLines={1}>
                {headerInfo?.title || 'Calculator'}
              </Text>
            </View>
          )}
          
          {/* Right side - Menu Button */}
          <TouchableOpacity 
            onPress={handleMenuPress}
            style={styles.menuButton}
            activeOpacity={0.5}
            hitSlop={HIT_SLOP}
          >
            <Menu size={24} color="#ffffff" />
            {invitationCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {invitationCount > 9 ? '9+' : invitationCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Dropdown Menu - No Modal, instant appearance */}
      {showMenu && (
        <>
          <Pressable 
            style={styles.modalBackdrop}
            onPress={closeMenu}
          />
          <View style={[styles.menuContainer, { top: insets.top + HEADER_HEIGHT }]}>
            {!showSettingsSubmenu ? (
              <>
                <TouchableOpacity
                  onPress={() => {
                    onNavigate('profile');
                    setShowMenu(false);
                  }}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  <User size={18} color={isDarkMode ? '#ffffff' : '#111827'} />
                  <Text style={styles.menuItemText}>Account</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    onNavigate('invitations');
                    setShowMenu(false);
                  }}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  <Mail size={18} color={isDarkMode ? '#ffffff' : '#111827'} />
                  <Text style={styles.menuItemText}>Invitations</Text>
                  {invitationCount > 0 && (
                    <View style={styles.menuBadge}>
                      <Text style={styles.menuBadgeText}>{invitationCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    onNavigate('timecard');
                    setShowMenu(false);
                  }}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  <Clock size={18} color={isDarkMode ? '#ffffff' : '#111827'} />
                  <Text style={styles.menuItemText}>Time Card</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <TouchableOpacity
                  onPress={() => setShowSettingsSubmenu(true)}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  <Settings size={18} color={isDarkMode ? '#ffffff' : '#111827'} />
                  <Text style={styles.menuItemText}>Settings</Text>
                  <ChevronLeft 
                    size={18} 
                    color={isDarkMode ? '#9ca3af' : '#6b7280'} 
                    style={{ transform: [{ rotate: '180deg' }] }}
                  />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  onPress={() => setShowSettingsSubmenu(false)}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  <ChevronLeft size={18} color={isDarkMode ? '#ffffff' : '#111827'} />
                  <Text style={[styles.menuItemText, { fontWeight: '600' }]}>Settings</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <TouchableOpacity
                  onPress={() => setIsDarkMode(!isDarkMode)}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  {isDarkMode ? (
                    <Sun size={18} color="#ffffff" />
                  ) : (
                    <Moon size={18} color="#111827" />
                  )}
                  <Text style={styles.menuItemText}>
                    {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <TouchableOpacity
                  onPress={() => openLink('https://proxtrades.com/privacy.html')}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  <Shield size={18} color={isDarkMode ? '#ffffff' : '#111827'} />
                  <Text style={styles.menuItemText}>Privacy Policy</Text>
                  <ExternalLink size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => openLink('https://proxtrades.com/terms.html')}
                  style={styles.menuItem}
                  activeOpacity={0.6}
                >
                  <FileText size={18} color={isDarkMode ? '#ffffff' : '#111827'} />
                  <Text style={styles.menuItemText}>Terms of Service</Text>
                  <ExternalLink size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                </TouchableOpacity>
              </>
            )}
          </View>
        </>
      )}
    </>
  );
});

const getStyles = (isDarkMode, headerBgColor, insets) => StyleSheet.create({
  header: {
    backgroundColor: headerBgColor,
    borderBottomWidth: isDarkMode ? 1 : 0,
    borderBottomColor: isDarkMode ? '#2a2a2a' : 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDarkMode ? 0.3 : 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  safeAreaBackground: {
    backgroundColor: headerBgColor,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 8,
    height: HEADER_HEIGHT, // Use fixed height instead of minHeight
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -8,
    paddingRight: 8,
    paddingVertical: 8,
    minHeight: TOUCH_TARGET_SIZE,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ffffff',
  },
  centerSection: {
    flex: 2,
    alignItems: 'center',
  },
  calculatorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  clockedInContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  bulletDot: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 16,
  },
  clockedInLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.95)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  clockedInJobTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    flex: 1,
  },
  menuButton: {
    padding: 12,
    minWidth: TOUCH_TARGET_SIZE,
    minHeight: TOUCH_TARGET_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#ef4444',
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  menuContainer: {
    position: 'absolute',
    right: 16,
    backgroundColor: isDarkMode ? '#1a1a1a' : '#ffffff',
    borderRadius: 12,
    borderWidth: isDarkMode ? 1 : 0,
    borderColor: isDarkMode ? '#2a2a2a' : 'transparent',
    minWidth: 220,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDarkMode ? 0.4 : 0.2,
        shadowRadius: 16,
      },
      android: {
        elevation: 16,
      },
    }),
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
    minHeight: 44,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '500',
    color: isDarkMode ? '#ffffff' : '#111827',
    flex: 1,
  },
  menuBadge: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  menuBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: isDarkMode ? '#2a2a2a' : '#f3f4f6',
    marginVertical: 4,
    marginHorizontal: 16,
  },
});

export default Header;