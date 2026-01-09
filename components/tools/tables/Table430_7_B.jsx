import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TextInput
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { ChevronLeft, Zap, Info, Search, Calculator } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

// NEC Table 430.7(B) - Locked-Rotor Indicating Code Letters
// kVA per Horsepower with Locked Rotor
const lockedRotorData = [
  { letter: 'A', min: 0, max: 3.14 },
  { letter: 'B', min: 3.15, max: 3.54 },
  { letter: 'C', min: 3.55, max: 3.99 },
  { letter: 'D', min: 4.0, max: 4.49 },
  { letter: 'E', min: 4.5, max: 4.99 },
  { letter: 'F', min: 5.0, max: 5.59 },
  { letter: 'G', min: 5.6, max: 6.29 },
  { letter: 'H', min: 6.3, max: 7.09 },
  { letter: 'J', min: 7.1, max: 7.99 },
  { letter: 'K', min: 8.0, max: 8.99 },
  { letter: 'L', min: 9.0, max: 9.99 },
  { letter: 'M', min: 10.0, max: 11.19 },
  { letter: 'N', min: 11.2, max: 12.49 },
  { letter: 'P', min: 12.5, max: 13.99 },
  { letter: 'R', min: 14.0, max: 15.99 },
  { letter: 'S', min: 16.0, max: 17.99 },
  { letter: 'T', min: 18.0, max: 19.99 },
  { letter: 'U', min: 20.0, max: 22.39 },
  { letter: 'V', min: 22.4, max: null }, // 22.4 and up
];

const Table430_7_B = ({ isDarkMode = false, onBack }) => {
  const colors = getColors(isDarkMode);
  const [searchLetter, setSearchLetter] = useState('');
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcHp, setCalcHp] = useState('');
  const [calcVoltage, setCalcVoltage] = useState('460');
  const [calcPhase, setCalcPhase] = useState('3');
  const [calcLetter, setCalcLetter] = useState('');

  // Filter data based on search
  const filteredData = searchLetter.trim() 
    ? lockedRotorData.filter(row => 
        row.letter.toLowerCase() === searchLetter.toLowerCase().trim()
      )
    : lockedRotorData;

  // Calculate locked rotor current
  const calculateLRA = () => {
    if (!calcHp || !calcVoltage || !calcLetter) return null;
    
    const hp = parseFloat(calcHp);
    const voltage = parseFloat(calcVoltage);
    const letterData = lockedRotorData.find(r => r.letter.toUpperCase() === calcLetter.toUpperCase());
    
    if (!letterData || !hp || !voltage) return null;
    
    // Use the max kVA/HP for worst-case calculation
    const kvaPerHp = letterData.max || letterData.min * 1.1; // For V, estimate 10% above min
    const totalKva = kvaPerHp * hp;
    
    let lra;
    if (calcPhase === '3') {
      // 3-phase: LRA = (kVA × 1000) / (V × 1.732)
      lra = (totalKva * 1000) / (voltage * 1.732);
    } else {
      // Single-phase: LRA = (kVA × 1000) / V
      lra = (totalKva * 1000) / voltage;
    }
    
    return {
      kvaPerHp,
      totalKva,
      lra: Math.round(lra * 10) / 10
    };
  };

  const calcResult = calculateLRA();

  const TableRow = ({ letter, min, max, isHighlighted }) => (
    <View style={[
      styles.tableRow,
      { 
        backgroundColor: isHighlighted 
          ? `${colors.primary}15` 
          : (lockedRotorData.indexOf(lockedRotorData.find(r => r.letter === letter)) % 2 === 0 
              ? colors.cardBg 
              : isDarkMode ? '#1e293b' : '#f8fafc')
      }
    ]}>
      <View style={[styles.letterCell, isHighlighted && { backgroundColor: `${colors.primary}25` }]}>
        <Text style={[styles.letterText, { color: isHighlighted ? colors.primary : colors.text }]}>
          {letter}
        </Text>
      </View>
      <View style={styles.rangeCell}>
        <Text style={[styles.rangeText, { color: colors.text }]}>
          {max ? `${min} - ${max}` : `${min} and up`}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Table 430.7(B)</Text>
          <Text style={styles.headerSubtitle}>Locked-Rotor Indicating Code Letters</Text>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Description Card */}
        <View style={[styles.descriptionCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={styles.descriptionHeader}>
            <Info size={20} color="#f59e0b" />
            <Text style={[styles.descriptionTitle, { color: colors.text }]}>
              About This Table
            </Text>
          </View>
          <Text style={[styles.descriptionText, { color: colors.subtext }]}>
            Code letters on motor nameplates indicate the locked-rotor kVA per horsepower. 
            This is used to calculate starting current (locked-rotor amps) for motor protection sizing.
          </Text>
          <View style={[styles.noteBox, { backgroundColor: isDarkMode ? '#1e293b' : '#fef3c7' }]}>
            <Text style={[styles.noteText, { color: isDarkMode ? '#fbbf24' : '#92400e' }]}>
              Note: Letters I, O, and Q are not used to avoid confusion with numbers.
            </Text>
          </View>
        </View>

        {/* Toggle Calculator */}
        <TouchableOpacity
          onPress={() => setShowCalculator(!showCalculator)}
          style={[styles.toggleButton, { 
            backgroundColor: showCalculator ? '#f59e0b' : colors.cardBg,
            borderColor: showCalculator ? '#f59e0b' : colors.border
          }]}
          activeOpacity={0.7}
        >
          <Calculator size={20} color={showCalculator ? 'white' : '#f59e0b'} />
          <Text style={[styles.toggleButtonText, { color: showCalculator ? 'white' : colors.text }]}>
            {showCalculator ? 'Hide Calculator' : 'Calculate Locked-Rotor Current'}
          </Text>
        </TouchableOpacity>

        {/* LRA Calculator */}
        {showCalculator && (
          <View style={[styles.calculatorCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Text style={[styles.calculatorTitle, { color: colors.text }]}>
              Locked-Rotor Current Calculator
            </Text>

            <View style={styles.calcRow}>
              <View style={styles.calcInputGroup}>
                <Text style={[styles.calcLabel, { color: colors.subtext }]}>Code Letter</Text>
                <TextInput
                  style={[styles.calcInput, { 
                    backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc',
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  value={calcLetter}
                  onChangeText={setCalcLetter}
                  placeholder="e.g., G"
                  placeholderTextColor={colors.subtext}
                  maxLength={1}
                  autoCapitalize="characters"
                />
              </View>
              <View style={styles.calcInputGroup}>
                <Text style={[styles.calcLabel, { color: colors.subtext }]}>Horsepower</Text>
                <TextInput
                  style={[styles.calcInput, { 
                    backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc',
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  value={calcHp}
                  onChangeText={setCalcHp}
                  placeholder="e.g., 20"
                  placeholderTextColor={colors.subtext}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.calcRow}>
              <View style={styles.calcInputGroup}>
                <Text style={[styles.calcLabel, { color: colors.subtext }]}>Voltage</Text>
                <TextInput
                  style={[styles.calcInput, { 
                    backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc',
                    color: colors.text,
                    borderColor: colors.border
                  }]}
                  value={calcVoltage}
                  onChangeText={setCalcVoltage}
                  placeholder="e.g., 460"
                  placeholderTextColor={colors.subtext}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.calcInputGroup}>
                <Text style={[styles.calcLabel, { color: colors.subtext }]}>Phase</Text>
                <View style={styles.phaseToggle}>
                  <TouchableOpacity
                    onPress={() => setCalcPhase('1')}
                    style={[
                      styles.phaseButton,
                      { 
                        backgroundColor: calcPhase === '1' ? '#f59e0b' : (isDarkMode ? '#1e293b' : '#f8fafc'),
                        borderColor: calcPhase === '1' ? '#f59e0b' : colors.border
                      }
                    ]}
                  >
                    <Text style={[styles.phaseButtonText, { color: calcPhase === '1' ? 'white' : colors.text }]}>
                      1Ø
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setCalcPhase('3')}
                    style={[
                      styles.phaseButton,
                      { 
                        backgroundColor: calcPhase === '3' ? '#f59e0b' : (isDarkMode ? '#1e293b' : '#f8fafc'),
                        borderColor: calcPhase === '3' ? '#f59e0b' : colors.border
                      }
                    ]}
                  >
                    <Text style={[styles.phaseButtonText, { color: calcPhase === '3' ? 'white' : colors.text }]}>
                      3Ø
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {calcResult && (
              <View style={[styles.resultBox, { backgroundColor: isDarkMode ? '#14532d' : '#dcfce7' }]}>
                <Text style={[styles.resultLabel, { color: isDarkMode ? '#86efac' : '#166534' }]}>
                  Locked-Rotor Current (LRA)
                </Text>
                <Text style={[styles.resultValue, { color: isDarkMode ? '#4ade80' : '#15803d' }]}>
                  {calcResult.lra} A
                </Text>
                <Text style={[styles.resultDetail, { color: isDarkMode ? '#86efac' : '#166534' }]}>
                  kVA/HP: {calcResult.kvaPerHp} × {calcHp} HP = {calcResult.totalKva.toFixed(1)} kVA
                </Text>
              </View>
            )}

            <Text style={[styles.formulaText, { color: colors.subtext }]}>
              Formula: LRA = (kVA × 1000) ÷ (V × {calcPhase === '3' ? '1.732' : '1'})
            </Text>
          </View>
        )}

        {/* Search */}
        <View style={[styles.searchContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Search size={18} color={colors.subtext} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search by code letter (e.g., G)"
            placeholderTextColor={colors.subtext}
            value={searchLetter}
            onChangeText={setSearchLetter}
            maxLength={1}
            autoCapitalize="characters"
          />
        </View>

        {/* Table */}
        <View style={[styles.tableContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          {/* Table Header */}
          <View style={[styles.tableHeader, { backgroundColor: '#f59e0b' }]}>
            <View style={styles.letterCell}>
              <Text style={styles.tableHeaderText}>Code{'\n'}Letter</Text>
            </View>
            <View style={styles.rangeCell}>
              <Text style={styles.tableHeaderText}>kVA per Horsepower{'\n'}with Locked Rotor</Text>
            </View>
          </View>

          {/* Table Body */}
          {filteredData.map((row) => (
            <TableRow
              key={row.letter}
              letter={row.letter}
              min={row.min}
              max={row.max}
              isHighlighted={searchLetter.toUpperCase() === row.letter}
            />
          ))}

          {filteredData.length === 0 && (
            <View style={styles.noResults}>
              <Text style={[styles.noResultsText, { color: colors.subtext }]}>
                No matching code letter found. Valid letters: A-H, J-N, P-V
              </Text>
            </View>
          )}
        </View>

        {/* Usage Notes */}
        <View style={[styles.notesCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.notesTitle, { color: colors.text }]}>
            How to Use This Table
          </Text>
          
          <View style={styles.noteItem}>
            <Text style={[styles.noteNumber, { color: '#f59e0b' }]}>1</Text>
            <Text style={[styles.noteItemText, { color: colors.subtext }]}>
              Find the code letter on the motor nameplate (required for AC motors ½ HP and larger)
            </Text>
          </View>
          
          <View style={styles.noteItem}>
            <Text style={[styles.noteNumber, { color: '#f59e0b' }]}>2</Text>
            <Text style={[styles.noteItemText, { color: colors.subtext }]}>
              Look up the kVA/HP range for that letter in the table
            </Text>
          </View>
          
          <View style={styles.noteItem}>
            <Text style={[styles.noteNumber, { color: '#f59e0b' }]}>3</Text>
            <Text style={[styles.noteItemText, { color: colors.subtext }]}>
              Multiply the max kVA/HP by the motor's horsepower to get total locked-rotor kVA
            </Text>
          </View>
          
          <View style={styles.noteItem}>
            <Text style={[styles.noteNumber, { color: '#f59e0b' }]}>4</Text>
            <Text style={[styles.noteItemText, { color: colors.subtext }]}>
              Calculate LRA using: (kVA × 1000) ÷ (Voltage × 1.732 for 3Ø)
            </Text>
          </View>
        </View>

        {/* Reference */}
        <View style={[styles.referenceCard, { backgroundColor: isDarkMode ? '#1e293b' : '#f0f9ff', borderColor: colors.border }]}>
          <Zap size={16} color="#3b82f6" />
          <Text style={[styles.referenceText, { color: isDarkMode ? '#93c5fd' : '#1e40af' }]}>
            NEC 430.7(B) • Required marking per 430.7(A)(8) for AC motors ½ HP or larger
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#f59e0b',
  },
  backButton: {
    padding: 4,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  descriptionCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  descriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  noteBox: {
    borderRadius: 8,
    padding: 10,
  },
  noteText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  toggleButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  calculatorCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  calculatorTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  calcRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  calcInputGroup: {
    flex: 1,
  },
  calcLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  calcInput: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  phaseToggle: {
    flexDirection: 'row',
    gap: 8,
  },
  phaseButton: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
  phaseButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  resultBox: {
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultValue: {
    fontSize: 32,
    fontWeight: '700',
  },
  resultDetail: {
    fontSize: 12,
    marginTop: 4,
  },
  formulaText: {
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  tableContainer: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tableHeaderText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  letterCell: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderRadius: 6,
  },
  letterText: {
    fontSize: 18,
    fontWeight: '700',
  },
  rangeCell: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: 16,
  },
  rangeText: {
    fontSize: 15,
  },
  noResults: {
    padding: 20,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 14,
    textAlign: 'center',
  },
  notesCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  notesTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  noteItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  noteNumber: {
    fontSize: 16,
    fontWeight: '700',
    width: 24,
    textAlign: 'center',
  },
  noteItemText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  referenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  referenceText: {
    flex: 1,
    fontSize: 12,
  },
});

export default Table430_7_B;