import React, { useState, forwardRef } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ruler, Thermometer, Scale, Square, Box, Wrench, Gauge, Zap, ArrowUpDown, Info } from 'lucide-react-native';
import CalculatorLayout, { Section, InputGroup, Select, InfoBox } from './CalculatorLayout';
import { getColors } from '../../../constants/theme';

const CONVERSION_DATA = {
  length: {
    name: 'Length',
    icon: Ruler,
    color: '#3b82f6',
    units: {
      inches: { name: 'Inches (in)', toBase: 0.0254 },
      feet: { name: 'Feet (ft)', toBase: 0.3048 },
      yards: { name: 'Yards (yd)', toBase: 0.9144 },
      miles: { name: 'Miles (mi)', toBase: 1609.344 },
      millimeters: { name: 'Millimeters (mm)', toBase: 0.001 },
      centimeters: { name: 'Centimeters (cm)', toBase: 0.01 },
      meters: { name: 'Meters (m)', toBase: 1 },
    }
  },
  temperature: {
    name: 'Temperature',
    icon: Thermometer,
    color: '#ef4444',
    units: {
      fahrenheit: { name: 'Fahrenheit (°F)' },
      celsius: { name: 'Celsius (°C)' },
      kelvin: { name: 'Kelvin (K)' },
    }
  },
  weight: {
    name: 'Weight',
    icon: Scale,
    color: '#10b981',
    units: {
      ounces: { name: 'Ounces (oz)', toBase: 0.0283495 },
      pounds: { name: 'Pounds (lb)', toBase: 0.453592 },
      grams: { name: 'Grams (g)', toBase: 0.001 },
      kilograms: { name: 'Kilograms (kg)', toBase: 1 },
    }
  },
  area: {
    name: 'Area',
    icon: Square,
    color: '#8b5cf6',
    units: {
      sq_inches: { name: 'Square Inches (in²)', toBase: 0.00064516 },
      sq_feet: { name: 'Square Feet (ft²)', toBase: 0.092903 },
      sq_meters: { name: 'Square Meters (m²)', toBase: 1 },
      acres: { name: 'Acres', toBase: 4046.86 },
    }
  },
  volume: {
    name: 'Volume',
    icon: Box,
    color: '#f59e0b',
    units: {
      cubic_inches: { name: 'Cubic Inches (in³)', toBase: 0.0163871 },
      cubic_feet: { name: 'Cubic Feet (ft³)', toBase: 28.3168 },
      gallons_us: { name: 'Gallons (US)', toBase: 3.78541 },
      liters: { name: 'Liters (L)', toBase: 1 },
    }
  },
  torque: {
    name: 'Torque',
    icon: Wrench,
    color: '#6366f1',
    units: {
      pound_feet: { name: 'Pound-Feet (lb-ft)', toBase: 1.35582 },
      pound_inches: { name: 'Pound-Inches (lb-in)', toBase: 0.112985 },
      newton_meters: { name: 'Newton-Meters (N·m)', toBase: 1 },
    }
  },
  pressure: {
    name: 'Pressure',
    icon: Gauge,
    color: '#ec4899',
    units: {
      psi: { name: 'PSI (lb/in²)', toBase: 6894.76 },
      bar: { name: 'Bar', toBase: 100000 },
      kilopascals: { name: 'Kilopascals (kPa)', toBase: 1000 },
    }
  },
  electrical: {
    name: 'Electrical',
    icon: Zap,
    color: '#eab308',
    units: {
      watts: { name: 'Watts (W)', toBase: 1 },
      kilowatts: { name: 'Kilowatts (kW)', toBase: 1000 },
      horsepower: { name: 'Horsepower (HP)', toBase: 745.7 },
      btu_hr: { name: 'BTU/hour', toBase: 0.293071 },
    }
  },
};

const convertTemperature = (value, fromUnit, toUnit) => {
  if (fromUnit === toUnit) return value;
  let celsius;
  switch (fromUnit) {
    case 'fahrenheit': celsius = (value - 32) * 5 / 9; break;
    case 'kelvin': celsius = value - 273.15; break;
    default: celsius = value;
  }
  switch (toUnit) {
    case 'fahrenheit': return (celsius * 9 / 5) + 32;
    case 'kelvin': return celsius + 273.15;
    default: return celsius;
  }
};

const convert = (value, fromUnit, toUnit, category) => {
  if (!value || isNaN(value)) return '';
  const numValue = parseFloat(value);
  if (category === 'temperature') return convertTemperature(numValue, fromUnit, toUnit);
  const categoryData = CONVERSION_DATA[category];
  const baseValue = numValue * categoryData.units[fromUnit].toBase;
  return baseValue / categoryData.units[toUnit].toBase;
};

const UnitConversionCalculator = forwardRef(({ isDarkMode = false }, ref) => {
  const colors = getColors(isDarkMode);
  const [activeCategory, setActiveCategory] = useState('length');
  const [fromUnit, setFromUnit] = useState('feet');
  const [toUnit, setToUnit] = useState('meters');
  const [inputValue, setInputValue] = useState('');

  const categoryData = CONVERSION_DATA[activeCategory];
  const CategoryIcon = categoryData.icon;

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    const units = Object.keys(CONVERSION_DATA[category].units);
    setFromUnit(units[0]);
    setToUnit(units[1]);
    setInputValue('');
  };

  const handleSwap = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  const result = convert(inputValue, fromUnit, toUnit, activeCategory);
  const formattedResult = result !== '' ? parseFloat(result).toFixed(4) : '';

  const unitOptions = Object.entries(categoryData.units).map(([key, data]) => ({
    value: key,
    label: data.name
  }));

  const getUnitAbbrev = (unit) => {
    return categoryData.units[unit]?.name.match(/\(([^)]+)\)/)?.[1] || unit;
  };

  return (
    <CalculatorLayout isDarkMode={isDarkMode}>
      <Section title="Conversion Type" icon={Ruler} color="#3b82f6" isDarkMode={isDarkMode}>
        <View style={styles.categoryGrid}>
          {Object.entries(CONVERSION_DATA).map(([key, data]) => {
            const Icon = data.icon;
            const isActive = activeCategory === key;
            return (
              <Pressable
                key={key}
                style={[
                  styles.categoryButton,
                  { 
                    backgroundColor: isActive ? data.color : (isDarkMode ? '#374151' : '#f3f4f6'),
                    borderColor: isActive ? data.color : colors.border,
                  }
                ]}
                onPress={() => handleCategoryChange(key)}
              >
                <Icon size={14} color={isActive ? '#ffffff' : colors.subtext} />
                <Text style={[
                  styles.categoryText,
                  { color: isActive ? '#ffffff' : colors.text }
                ]} numberOfLines={1}>
                  {data.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title={categoryData.name} icon={CategoryIcon} color={categoryData.color} isDarkMode={isDarkMode}>
        <View style={styles.inputRow}>
          <View style={styles.inputItem}>
            <InputGroup label="From" isDarkMode={isDarkMode}>
              <Select
                value={fromUnit}
                onValueChange={setFromUnit}
                isDarkMode={isDarkMode}
                options={unitOptions}
              />
            </InputGroup>
          </View>
          <View style={styles.inputItem}>
            <InputGroup label="To" isDarkMode={isDarkMode}>
              <Select
                value={toUnit}
                onValueChange={setToUnit}
                isDarkMode={isDarkMode}
                options={unitOptions}
              />
            </InputGroup>
          </View>
        </View>

        <View style={styles.conversionRow}>
          <View style={[
            styles.valueContainer,
            { backgroundColor: isDarkMode ? '#1f2937' : '#ffffff', borderColor: colors.border }
          ]}>
            <TextInput
              style={[styles.valueInput, { color: colors.text }]}
              value={inputValue}
              onChangeText={setInputValue}
              placeholder="0"
              placeholderTextColor={colors.subtext}
              keyboardType="decimal-pad"
            />
            <Text style={[styles.unitAbbrev, { color: colors.subtext }]}>{getUnitAbbrev(fromUnit)}</Text>
          </View>

          <Pressable
            style={[styles.swapButton, { backgroundColor: categoryData.color }]}
            onPress={handleSwap}
          >
            <ArrowUpDown size={18} color="#ffffff" />
          </Pressable>

          <View style={[
            styles.valueContainer,
            styles.resultContainer,
            { backgroundColor: `${categoryData.color}15`, borderColor: categoryData.color }
          ]}>
            <Text style={[styles.resultValue, { color: categoryData.color }]}>
              {formattedResult || '—'}
            </Text>
            <Text style={[styles.unitAbbrev, { color: colors.subtext }]}>{getUnitAbbrev(toUnit)}</Text>
          </View>
        </View>
      </Section>

      <InfoBox type="info" icon={Info} isDarkMode={isDarkMode}>
        <Text style={[styles.tipText, { color: colors.subtext }]}>
          1 HP = 746W • 1 ft = 0.3048m • 1 lb = 0.4536 kg • °C = (°F - 32) × 5/9
        </Text>
      </InfoBox>
    </CalculatorLayout>
  );
});

const styles = StyleSheet.create({
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
    width: '48%'
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600'
  },
  inputRow: {
    flexDirection: 'row',
    gap: 6
  },
  inputItem: {
    flex: 1
  },
  conversionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10
  },
  valueContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  valueInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600'
  },
  unitAbbrev: {
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 6
  },
  swapButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  resultContainer: {
    justifyContent: 'center'
  },
  resultValue: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700'
  },
  tipText: {
    fontSize: 12
  }
});

export default UnitConversionCalculator;