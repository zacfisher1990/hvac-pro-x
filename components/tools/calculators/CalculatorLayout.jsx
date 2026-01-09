import React from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Modal } from 'react-native';
import { getColors } from '../../../constants/theme';

const CalculatorLayout = ({ isDarkMode = false, children }) => {
  const colors = getColors(isDarkMode);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.mainBg }]}>
      <View style={styles.content}>
        {children}
      </View>
    </ScrollView>
  );
};

export const Section = ({ title, icon: Icon, color, isDarkMode, children, style = {} }) => {
  const colors = getColors(isDarkMode);

  return (
    <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border }, style]}>
      {title && (
        <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
          {Icon && (
            <View style={[styles.iconContainer, { backgroundColor: color ? `${color}15` : colors.inputBg }]}>
              <Icon size={16} color={color || colors.text} />
            </View>
          )}
          <Text style={[styles.sectionTitle, { color: color || colors.text }]}>
            {title}
          </Text>
        </View>
      )}
      {children}
    </View>
  );
};

export const InputGroup = ({ label, helpText, isDarkMode, children }) => {
  const colors = getColors(isDarkMode);

  return (
    <View style={styles.inputGroup}>
      {label && (
        <Text style={[styles.label, { color: colors.text }]}>
          {label}
        </Text>
      )}
      {children}
      {helpText && (
        <Text style={[styles.helpText, { color: colors.subtext }]}>
          {helpText}
        </Text>
      )}
    </View>
  );
};

export const Input = ({ value, onChangeText, placeholder, isDarkMode, disabled = false, unit, keyboardType = 'default', ...props }) => {
  const colors = getColors(isDarkMode);

  return (
    <View style={styles.inputContainer}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        editable={!disabled}
        keyboardType={keyboardType}
        style={[
          styles.input,
          {
            backgroundColor: disabled ? colors.inputBg : colors.cardBg,
            borderColor: colors.border,
            color: colors.text,
            paddingRight: unit ? 40 : 10
          }
        ]}
        placeholderTextColor={colors.subtext}
        {...props}
      />
      {unit && (
        <Text style={[styles.unit, { color: colors.subtext }]}>
          {unit}
        </Text>
      )}
    </View>
  );
};

export const Select = ({ value, onValueChange, options, isDarkMode, disabled = false }) => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const colors = getColors(isDarkMode);

  const selectedOption = options.find(opt => opt.value === value);

  const handleSelect = (optionValue) => {
    onValueChange(optionValue);
    setModalVisible(false);
  };

  return (
    <>
      <Pressable
        onPress={disabled ? null : () => setModalVisible(true)}
        style={[
          styles.select,
          {
            backgroundColor: disabled ? colors.inputBg : colors.cardBg,
            borderColor: colors.border
          }
        ]}
        disabled={disabled}
      >
        <Text style={[styles.selectText, { color: colors.text }]}>
          {selectedOption?.label || 'Select...'}
        </Text>
        <Text style={[styles.selectArrow, { color: colors.text }]}>▼</Text>
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.cardBg }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Select Option</Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Text style={[styles.modalClose, { color: colors.blue }]}>Done</Text>
              </Pressable>
            </View>
            <ScrollView style={styles.modalOptions}>
              {options.map((option) => (
                <Pressable
                  key={option.value}
                  style={[
                    styles.modalOption,
                    { borderBottomColor: colors.border },
                    option.value === value && { backgroundColor: `${colors.blue}15` }
                  ]}
                  onPress={() => handleSelect(option.value)}
                >
                  <Text 
                    style={[
                      styles.modalOptionText, 
                      { color: colors.text },
                      option.value === value && { fontWeight: '600', color: colors.blue }
                    ]}
                  >
                    {option.label}
                  </Text>
                  {option.value === value && (
                    <Text style={[styles.checkmark, { color: colors.blue }]}>✔</Text>
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

export const ResultCard = ({ 
  label, 
  value, 
  unit, 
  color = '#3b82f6', 
  variant = 'default',
  isDarkMode 
}) => {
  const colors = getColors(isDarkMode);

  const getVariantStyle = () => {
    switch (variant) {
      case 'prominent':
        return {
          backgroundColor: color,
          borderColor: color,
          labelColor: 'rgba(255,255,255,0.8)',
          valueColor: '#ffffff',
          unitColor: 'rgba(255,255,255,0.7)'
        };
      case 'subtle':
        return {
          backgroundColor: colors.inputBg,
          borderColor: colors.border,
          labelColor: colors.subtext,
          valueColor: colors.text,
          unitColor: colors.subtext
        };
      default:
        return {
          backgroundColor: `${color}15`,
          borderColor: `${color}30`,
          labelColor: colors.subtext,
          valueColor: color,
          unitColor: colors.subtext
        };
    }
  };

  const variantStyle = getVariantStyle();

  return (
    <View style={[styles.resultCard, { backgroundColor: variantStyle.backgroundColor, borderColor: variantStyle.borderColor }]}>
      <Text style={[styles.resultLabel, { color: variantStyle.labelColor }]}>
        {label}
      </Text>
      <Text style={[styles.resultValue, { color: variantStyle.valueColor }]}>
        {value}
      </Text>
      {unit && (
        <Text style={[styles.resultUnit, { color: variantStyle.unitColor }]}>
          {unit}
        </Text>
      )}
    </View>
  );
};

export const InfoBox = ({ 
  type = 'info',
  icon: Icon,
  title,
  children,
  isDarkMode
}) => {
  const colors = getColors(isDarkMode);
  
  const typeStyles = {
    info: {
      background: isDarkMode ? `${colors.blue}20` : '#dbeafe',
      border: colors.blue,
      iconColor: colors.blue,
      textColor: isDarkMode ? '#93c5fd' : '#1e40af'
    },
    warning: {
      background: isDarkMode ? `${colors.amber}20` : '#fef3c7',
      border: colors.amber,
      iconColor: colors.amber,
      textColor: isDarkMode ? '#fbbf24' : '#92400e'
    },
    success: {
      background: isDarkMode ? `${colors.green}20` : '#d1fae5',
      border: colors.green,
      iconColor: colors.green,
      textColor: isDarkMode ? '#6ee7b7' : '#065f46'
    },
    error: {
      background: isDarkMode ? `${colors.red}20` : '#fee2e2',
      border: colors.red,
      iconColor: colors.red,
      textColor: isDarkMode ? '#fca5a5' : '#991b1b'
    }
  };

  const style = typeStyles[type];

  return (
    <View style={[styles.infoBox, { backgroundColor: style.background, borderColor: style.border }]}>
      <View style={styles.infoBoxContent}>
        {Icon && (
          <Icon size={18} color={style.iconColor} style={styles.infoBoxIcon} />
        )}
        <View style={styles.infoBoxText}>
          {title && (
            <Text style={[styles.infoBoxTitle, { color: style.textColor }]}>
              {title}
            </Text>
          )}
          <Text style={[styles.infoBoxBody, { color: style.textColor }]}>
            {children}
          </Text>
        </View>
      </View>
    </View>
  );
};

export const TabGroup = ({ tabs, activeTab, onChange, isDarkMode }) => {
  const colors = getColors(isDarkMode);

  return (
    <View style={[styles.tabGroup, { borderColor: colors.blue }]}>
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        const isLast = index === tabs.length - 1;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            style={[
              styles.tab,
              {
                backgroundColor: isActive ? colors.blue : 'transparent',
                borderRightWidth: isLast ? 0 : 1,
                borderRightColor: colors.blue
              }
            ]}
          >
            <Text style={[styles.tabText, { color: isActive ? '#ffffff' : colors.blue }]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export const Button = ({ 
  onPress, 
  title, 
  variant = 'primary',
  isDarkMode,
  disabled = false,
  icon: Icon
}) => {
  const colors = getColors(isDarkMode);
  
  const getVariantStyle = () => {
    if (disabled) {
      return {
        backgroundColor: colors.border,
        textColor: colors.subtext
      };
    }
    
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: colors.blue,
          textColor: '#ffffff'
        };
      case 'secondary':
        return {
          backgroundColor: colors.inputBg,
          textColor: colors.text
        };
      case 'danger':
        return {
          backgroundColor: colors.red,
          textColor: '#ffffff'
        };
      default:
        return {
          backgroundColor: colors.blue,
          textColor: '#ffffff'
        };
    }
  };

  const variantStyle = getVariantStyle();

  return (
    <Pressable
      onPress={disabled ? null : onPress}
      disabled={disabled}
      style={[styles.button, { backgroundColor: variantStyle.backgroundColor }]}
    >
      {Icon && <Icon size={16} color={variantStyle.textColor} style={styles.buttonIcon} />}
      <Text style={[styles.buttonText, { color: variantStyle.textColor }]}>
        {title}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    padding: 12,
    paddingBottom: 24
  },
  section: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600'
  },
  inputGroup: {
    marginBottom: 10
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 5
  },
  helpText: {
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 4
  },
  inputContainer: {
    position: 'relative'
  },
  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderRadius: 6,
    fontSize: 14
  },
  unit: {
    position: 'absolute',
    right: 10,
    top: 10,
    fontSize: 13
  },
  select: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  selectText: {
    fontSize: 14,
    flex: 1
  },
  selectArrow: {
    fontSize: 10,
    marginLeft: 8
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  modalContent: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    maxHeight: '50%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '600'
  },
  modalClose: {
    fontSize: 15,
    fontWeight: '600'
  },
  modalOptions: {
    paddingBottom: 16
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1
  },
  modalOptionText: {
    fontSize: 15
  },
  checkmark: {
    fontSize: 16,
    fontWeight: '600'
  },
  resultCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center'
  },
  resultLabel: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2
  },
  resultValue: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 26
  },
  resultUnit: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1
  },
  infoBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    marginTop: 8
  },
  infoBoxContent: {
    flexDirection: 'row'
  },
  infoBoxIcon: {
    marginRight: 10,
    marginTop: 1
  },
  infoBoxText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18
  },
  infoBoxTitle: {
    fontWeight: '600',
    marginBottom: 4,
    fontSize: 13
  },
  infoBoxBody: {
    lineHeight: 18,
    fontSize: 13
  },
  tabGroup: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#3b82f6'
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600'
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    gap: 6
  },
  buttonIcon: {
    marginRight: 2
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600'
  }
});

export default CalculatorLayout;