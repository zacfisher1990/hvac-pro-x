import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Info } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';
import OhmsLawBasic from './OhmsLawBasic';
import OhmsLawSeries from './OhmsLawSeries';
import OhmsLawParallel from './OhmsLawParallel';
import CalculatorLayout, { InfoBox, TabGroup } from './CalculatorLayout';

const OhmsLawCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [activeTab, setActiveTab] = useState('basic');

  const tabs = [
    { id: 'basic', label: 'Basic' },
    { id: 'series', label: 'Series' },
    { id: 'parallel', label: 'Parallel' }
  ];

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      <TabGroup 
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        isDarkMode={isDarkMode}
      />

      <View style={styles.tabContent}>
        {activeTab === 'basic' && (
          <OhmsLawBasic isDarkMode={isDarkMode} />
        )}

        {activeTab === 'series' && (
          <OhmsLawSeries isDarkMode={isDarkMode} />
        )}

        {activeTab === 'parallel' && (
          <OhmsLawParallel isDarkMode={isDarkMode} />
        )}
      </View>

      {/* Formula Reference Footer */}
      {activeTab === 'basic' && (
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Ohm's Law">
          <Text style={[styles.formulaText, { color: colors.subtext }]}>
            E = I × R  •  I = E ÷ R  •  R = E ÷ I  •  P = E × I
          </Text>
        </InfoBox>
      )}

      {activeTab === 'series' && (
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Series Circuit">
          <Text style={[styles.formulaText, { color: colors.subtext }]}>
            I = same throughout  •  E = E₁+E₂+E₃  •  R = R₁+R₂+R₃
          </Text>
        </InfoBox>
      )}

      {activeTab === 'parallel' && (
        <InfoBox type="info" icon={Info} isDarkMode={isDarkMode} title="Parallel Circuit">
          <Text style={[styles.formulaText, { color: colors.subtext }]}>
            E = same throughout  •  I = I₁+I₂+I₃  •  1/R = 1/R₁+1/R₂+1/R₃
          </Text>
        </InfoBox>
      )}
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  tabContent: {
    marginTop: 10
  },
  formulaText: {
    fontSize: 12
  }
});

export default OhmsLawCalculator;