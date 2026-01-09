import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image,
  ScrollView,
  Dimensions,
  Modal
} from 'react-native';
import { GestureHandlerRootView, TouchableOpacity, RectButton } from 'react-native-gesture-handler';
import { ArrowLeft, X, Info } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const { width: screenWidth } = Dimensions.get('window');

const SchematicViewer = ({ 
  schematic, 
  onBack, 
  isDarkMode = false 
}) => {
  const [showInfo, setShowInfo] = useState(false);
  
  const colors = getColors(isDarkMode);

  // Base width for the schematic (fits screen with padding)
  const baseWidth = screenWidth - 32;

  // Render the schematic - supports both SVG components and PNG images
  const renderSchematic = () => {
    // If schematic has an SVG component, use it
    if (schematic.SvgComponent) {
      const SvgComponent = schematic.SvgComponent;
      return (
        <View style={styles.imageWrapper}>
          <SvgComponent 
            isDarkMode={isDarkMode} 
            width={baseWidth}
          />
        </View>
      );
    }
    
    // Otherwise fall back to PNG images
    const imageSource = isDarkMode ? schematic.imageDark : schematic.imageLight;
    
    return (
      <View style={styles.imageWrapper}>
        <Image
          source={imageSource}
          style={[
            styles.schematicImage,
            { 
              width: baseWidth,
              height: baseWidth * 1.1,
            }
          ]}
          resizeMode="contain"
        />
      </View>
    );
  };

  // Standalone Info Modal Component - rendered at top level
  const InfoModal = () => (
    <Modal
      visible={showInfo}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowInfo(false)}
    >
      <GestureHandlerRootView style={styles.modalRoot}>
        {/* Full screen overlay */}
        <View style={styles.infoOverlay}>
          {/* Tap outside to close - using RectButton for native thread handling */}
          <RectButton 
            style={StyleSheet.absoluteFill}
            onPress={() => setShowInfo(false)}
          />
          
          {/* Modal Content Container */}
          <View style={[styles.infoModal, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            {/* Header with title and close button */}
            <View style={styles.infoHeader}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>
                {schematic.name}
              </Text>
              <TouchableOpacity 
                onPress={() => setShowInfo(false)} 
                style={styles.closeButton}
                activeOpacity={0.7}
              >
                <X size={24} color={colors.subtext} />
              </TouchableOpacity>
            </View>
            
            {/* Description */}
            <Text style={[styles.infoDescription, { color: colors.subtext }]}>
              {schematic.description}
            </Text>

            {/* Notes Section */}
            {schematic.notes && (
              <View style={[styles.notesSection, { backgroundColor: isDarkMode ? '#1a1a1a' : '#f3f4f6' }]}>
                <Text style={[styles.notesTitle, { color: colors.text }]}>Notes</Text>
                <Text style={[styles.notesText, { color: colors.subtext }]}>
                  {schematic.notes}
                </Text>
              </View>
            )}

            {/* NEC Reference Section */}
            {schematic.necReference && (
              <View style={[styles.necSection, { backgroundColor: '#3b82f620' }]}>
                <Text style={[styles.necTitle, { color: '#3b82f6' }]}>NEC Reference</Text>
                <Text style={[styles.necText, { color: colors.text }]}>
                  {schematic.necReference}
                </Text>
              </View>
            )}
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header */}
      <View style={[styles.header, { 
        backgroundColor: colors.cardBg, 
        borderBottomColor: colors.border 
      }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
            {schematic.name}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setShowInfo(true)}
          style={styles.infoButton}
          activeOpacity={0.7}
        >
          <Info size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Schematic View */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        centerContent={true}
      >
        {renderSchematic()}
      </ScrollView>

      {/* Info Modal - Rendered outside ScrollView at component root */}
      <InfoModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  infoButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  imageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  schematicImage: {
    backgroundColor: 'transparent',
  },
  // Modal styles
  modalRoot: {
    flex: 1,
  },
  infoOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  infoModal: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    // Elevation for Android
    elevation: 10,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  closeButton: {
    padding: 4,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoDescription: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  notesSection: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  notesTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  notesText: {
    fontSize: 13,
    lineHeight: 20,
  },
  necSection: {
    padding: 12,
    borderRadius: 8,
  },
  necTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  necText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default SchematicViewer;