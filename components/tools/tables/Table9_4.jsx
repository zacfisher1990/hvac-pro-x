import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  ScrollView, 
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { ChevronLeft, Search, X, Info, ChevronDown, ChevronUp } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const Table9_4 = ({ isDarkMode = false, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const [expandedConduit, setExpandedConduit] = useState('EMT');

  const colors = getColors(isDarkMode);

  // Chapter 9, Table 4 - Dimensions and Percent Area of Conduit and Tubing
  // Areas are in square inches
  const conduitData = {
    'EMT': {
      name: 'Electrical Metallic Tubing',
      article: '358',
      sizes: [
        { trade: '1/2', metric: '16', id: 0.622, area: 0.304, fill1: 0.161, fill2: 0.094, fillOver2: 0.122 },
        { trade: '3/4', metric: '21', id: 0.824, area: 0.533, fill1: 0.283, fill2: 0.165, fillOver2: 0.213 },
        { trade: '1', metric: '27', id: 1.049, area: 0.864, fill1: 0.458, fill2: 0.268, fillOver2: 0.346 },
        { trade: '1-1/4', metric: '35', id: 1.380, area: 1.496, fill1: 0.793, fill2: 0.464, fillOver2: 0.598 },
        { trade: '1-1/2', metric: '41', id: 1.610, area: 2.036, fill1: 1.079, fill2: 0.631, fillOver2: 0.814 },
        { trade: '2', metric: '53', id: 2.067, area: 3.356, fill1: 1.778, fill2: 1.040, fillOver2: 1.342 },
        { trade: '2-1/2', metric: '63', id: 2.731, area: 5.858, fill1: 3.105, fill2: 1.816, fillOver2: 2.343 },
        { trade: '3', metric: '78', id: 3.356, area: 8.846, fill1: 4.688, fill2: 2.742, fillOver2: 3.538 },
        { trade: '3-1/2', metric: '91', id: 3.834, area: 11.545, fill1: 6.119, fill2: 3.579, fillOver2: 4.618 },
        { trade: '4', metric: '103', id: 4.334, area: 14.753, fill1: 7.819, fill2: 4.573, fillOver2: 5.901 },
      ],
    },
    'ENT': {
      name: 'Electrical Nonmetallic Tubing',
      article: '362',
      sizes: [
        { trade: '1/2', metric: '16', id: 0.560, area: 0.246, fill1: 0.131, fill2: 0.076, fillOver2: 0.099 },
        { trade: '3/4', metric: '21', id: 0.760, area: 0.454, fill1: 0.240, fill2: 0.141, fillOver2: 0.181 },
        { trade: '1', metric: '27', id: 0.980, area: 0.754, fill1: 0.400, fill2: 0.234, fillOver2: 0.302 },
        { trade: '1-1/4', metric: '35', id: 1.290, area: 1.307, fill1: 0.693, fill2: 0.405, fillOver2: 0.523 },
        { trade: '1-1/2', metric: '41', id: 1.520, area: 1.814, fill1: 0.962, fill2: 0.562, fillOver2: 0.726 },
        { trade: '2', metric: '53', id: 1.960, area: 3.017, fill1: 1.599, fill2: 0.935, fillOver2: 1.207 },
      ],
    },
    'FMC': {
      name: 'Flexible Metal Conduit',
      article: '348',
      sizes: [
        { trade: '3/8', metric: '12', id: 0.384, area: 0.116, fill1: 0.061, fill2: 0.036, fillOver2: 0.046 },
        { trade: '1/2', metric: '16', id: 0.635, area: 0.317, fill1: 0.168, fill2: 0.098, fillOver2: 0.127 },
        { trade: '3/4', metric: '21', id: 0.824, area: 0.533, fill1: 0.283, fill2: 0.165, fillOver2: 0.213 },
        { trade: '1', metric: '27', id: 1.020, area: 0.817, fill1: 0.433, fill2: 0.253, fillOver2: 0.327 },
        { trade: '1-1/4', metric: '35', id: 1.275, area: 1.277, fill1: 0.677, fill2: 0.396, fillOver2: 0.511 },
        { trade: '1-1/2', metric: '41', id: 1.538, area: 1.858, fill1: 0.985, fill2: 0.576, fillOver2: 0.743 },
        { trade: '2', metric: '53', id: 2.040, area: 3.269, fill1: 1.732, fill2: 1.013, fillOver2: 1.307 },
        { trade: '2-1/2', metric: '63', id: 2.500, area: 4.909, fill1: 2.602, fill2: 1.522, fillOver2: 1.963 },
        { trade: '3', metric: '78', id: 3.000, area: 7.069, fill1: 3.746, fill2: 2.191, fillOver2: 2.827 },
        { trade: '3-1/2', metric: '91', id: 3.500, area: 9.621, fill1: 5.099, fill2: 2.982, fillOver2: 3.848 },
        { trade: '4', metric: '103', id: 4.000, area: 12.566, fill1: 6.660, fill2: 3.896, fillOver2: 5.027 },
      ],
    },
    'IMC': {
      name: 'Intermediate Metal Conduit',
      article: '342',
      sizes: [
        { trade: '1/2', metric: '16', id: 0.660, area: 0.342, fill1: 0.181, fill2: 0.106, fillOver2: 0.137 },
        { trade: '3/4', metric: '21', id: 0.864, area: 0.586, fill1: 0.311, fill2: 0.182, fillOver2: 0.235 },
        { trade: '1', metric: '27', id: 1.105, area: 0.959, fill1: 0.508, fill2: 0.297, fillOver2: 0.384 },
        { trade: '1-1/4', metric: '35', id: 1.448, area: 1.647, fill1: 0.873, fill2: 0.510, fillOver2: 0.659 },
        { trade: '1-1/2', metric: '41', id: 1.683, area: 2.225, fill1: 1.179, fill2: 0.690, fillOver2: 0.890 },
        { trade: '2', metric: '53', id: 2.150, area: 3.630, fill1: 1.924, fill2: 1.125, fillOver2: 1.452 },
        { trade: '2-1/2', metric: '63', id: 2.557, area: 5.135, fill1: 2.722, fill2: 1.592, fillOver2: 2.054 },
        { trade: '3', metric: '78', id: 3.176, area: 7.922, fill1: 4.199, fill2: 2.456, fillOver2: 3.169 },
        { trade: '3-1/2', metric: '91', id: 3.671, area: 10.584, fill1: 5.610, fill2: 3.281, fillOver2: 4.234 },
        { trade: '4', metric: '103', id: 4.166, area: 13.631, fill1: 7.225, fill2: 4.226, fillOver2: 5.452 },
      ],
    },
    'RMC': {
      name: 'Rigid Metal Conduit',
      article: '344',
      sizes: [
        { trade: '1/2', metric: '16', id: 0.632, area: 0.314, fill1: 0.166, fill2: 0.097, fillOver2: 0.125 },
        { trade: '3/4', metric: '21', id: 0.836, area: 0.549, fill1: 0.291, fill2: 0.170, fillOver2: 0.220 },
        { trade: '1', metric: '27', id: 1.063, area: 0.887, fill1: 0.470, fill2: 0.275, fillOver2: 0.355 },
        { trade: '1-1/4', metric: '35', id: 1.394, area: 1.526, fill1: 0.809, fill2: 0.473, fillOver2: 0.610 },
        { trade: '1-1/2', metric: '41', id: 1.624, area: 2.071, fill1: 1.098, fill2: 0.642, fillOver2: 0.829 },
        { trade: '2', metric: '53', id: 2.083, area: 3.408, fill1: 1.806, fill2: 1.056, fillOver2: 1.363 },
        { trade: '2-1/2', metric: '63', id: 2.489, area: 4.866, fill1: 2.579, fill2: 1.508, fillOver2: 1.946 },
        { trade: '3', metric: '78', id: 3.090, area: 7.499, fill1: 3.974, fill2: 2.325, fillOver2: 3.000 },
        { trade: '3-1/2', metric: '91', id: 3.570, area: 10.010, fill1: 5.305, fill2: 3.103, fillOver2: 4.004 },
        { trade: '4', metric: '103', id: 4.050, area: 12.882, fill1: 6.828, fill2: 3.994, fillOver2: 5.153 },
        { trade: '5', metric: '129', id: 5.073, area: 20.212, fill1: 10.713, fill2: 6.266, fillOver2: 8.085 },
        { trade: '6', metric: '155', id: 6.093, area: 29.158, fill1: 15.454, fill2: 9.039, fillOver2: 11.663 },
      ],
    },
    'PVC-40': {
      name: 'PVC Conduit, Schedule 40',
      article: '352',
      sizes: [
        { trade: '1/2', metric: '16', id: 0.602, area: 0.285, fill1: 0.151, fill2: 0.088, fillOver2: 0.114 },
        { trade: '3/4', metric: '21', id: 0.804, area: 0.508, fill1: 0.269, fill2: 0.157, fillOver2: 0.203 },
        { trade: '1', metric: '27', id: 1.029, area: 0.832, fill1: 0.441, fill2: 0.258, fillOver2: 0.333 },
        { trade: '1-1/4', metric: '35', id: 1.360, area: 1.453, fill1: 0.770, fill2: 0.450, fillOver2: 0.581 },
        { trade: '1-1/2', metric: '41', id: 1.590, area: 1.986, fill1: 1.052, fill2: 0.616, fillOver2: 0.794 },
        { trade: '2', metric: '53', id: 2.047, area: 3.291, fill1: 1.744, fill2: 1.020, fillOver2: 1.316 },
        { trade: '2-1/2', metric: '63', id: 2.445, area: 4.695, fill1: 2.489, fill2: 1.455, fillOver2: 1.878 },
        { trade: '3', metric: '78', id: 3.042, area: 7.268, fill1: 3.852, fill2: 2.253, fillOver2: 2.907 },
        { trade: '3-1/2', metric: '91', id: 3.521, area: 9.737, fill1: 5.161, fill2: 3.019, fillOver2: 3.895 },
        { trade: '4', metric: '103', id: 3.998, area: 12.554, fill1: 6.654, fill2: 3.892, fillOver2: 5.022 },
        { trade: '5', metric: '129', id: 5.016, area: 19.761, fill1: 10.473, fill2: 6.126, fillOver2: 7.904 },
        { trade: '6', metric: '155', id: 6.031, area: 28.567, fill1: 15.141, fill2: 8.856, fillOver2: 11.427 },
      ],
    },
    'PVC-80': {
      name: 'PVC Conduit, Schedule 80',
      article: '352',
      sizes: [
        { trade: '1/2', metric: '16', id: 0.526, area: 0.217, fill1: 0.115, fill2: 0.067, fillOver2: 0.087 },
        { trade: '3/4', metric: '21', id: 0.722, area: 0.409, fill1: 0.217, fill2: 0.127, fillOver2: 0.164 },
        { trade: '1', metric: '27', id: 0.936, area: 0.688, fill1: 0.365, fill2: 0.213, fillOver2: 0.275 },
        { trade: '1-1/4', metric: '35', id: 1.255, area: 1.237, fill1: 0.656, fill2: 0.383, fillOver2: 0.495 },
        { trade: '1-1/2', metric: '41', id: 1.476, area: 1.711, fill1: 0.907, fill2: 0.530, fillOver2: 0.684 },
        { trade: '2', metric: '53', id: 1.913, area: 2.874, fill1: 1.523, fill2: 0.891, fillOver2: 1.150 },
        { trade: '2-1/2', metric: '63', id: 2.290, area: 4.119, fill1: 2.183, fill2: 1.277, fillOver2: 1.647 },
        { trade: '3', metric: '78', id: 2.864, area: 6.442, fill1: 3.414, fill2: 1.997, fillOver2: 2.577 },
        { trade: '3-1/2', metric: '91', id: 3.326, area: 8.688, fill1: 4.605, fill2: 2.693, fillOver2: 3.475 },
        { trade: '4', metric: '103', id: 3.786, area: 11.258, fill1: 5.967, fill2: 3.490, fillOver2: 4.503 },
        { trade: '5', metric: '129', id: 4.768, area: 17.855, fill1: 9.463, fill2: 5.535, fillOver2: 7.142 },
        { trade: '6', metric: '155', id: 5.709, area: 25.598, fill1: 13.567, fill2: 7.935, fillOver2: 10.239 },
      ],
    },
    'LFNC-B': {
      name: 'Liquidtight Flexible Nonmetallic Conduit (Type B)',
      article: '356',
      sizes: [
        { trade: '3/8', metric: '12', id: 0.494, area: 0.192, fill1: 0.102, fill2: 0.059, fillOver2: 0.077 },
        { trade: '1/2', metric: '16', id: 0.632, area: 0.314, fill1: 0.166, fill2: 0.097, fillOver2: 0.125 },
        { trade: '3/4', metric: '21', id: 0.830, area: 0.541, fill1: 0.287, fill2: 0.168, fillOver2: 0.216 },
        { trade: '1', metric: '27', id: 1.054, area: 0.873, fill1: 0.462, fill2: 0.270, fillOver2: 0.349 },
        { trade: '1-1/4', metric: '35', id: 1.395, area: 1.528, fill1: 0.810, fill2: 0.474, fillOver2: 0.611 },
        { trade: '1-1/2', metric: '41', id: 1.588, area: 1.981, fill1: 1.050, fill2: 0.614, fillOver2: 0.792 },
        { trade: '2', metric: '53', id: 2.033, area: 3.246, fill1: 1.720, fill2: 1.006, fillOver2: 1.298 },
      ],
    },
    'LFMC': {
      name: 'Liquidtight Flexible Metal Conduit',
      article: '350',
      sizes: [
        { trade: '3/8', metric: '12', id: 0.494, area: 0.192, fill1: 0.102, fill2: 0.059, fillOver2: 0.077 },
        { trade: '1/2', metric: '16', id: 0.632, area: 0.314, fill1: 0.166, fill2: 0.097, fillOver2: 0.125 },
        { trade: '3/4', metric: '21', id: 0.830, area: 0.541, fill1: 0.287, fill2: 0.168, fillOver2: 0.216 },
        { trade: '1', metric: '27', id: 1.054, area: 0.873, fill1: 0.462, fill2: 0.270, fillOver2: 0.349 },
        { trade: '1-1/4', metric: '35', id: 1.395, area: 1.528, fill1: 0.810, fill2: 0.474, fillOver2: 0.611 },
        { trade: '1-1/2', metric: '41', id: 1.588, area: 1.981, fill1: 1.050, fill2: 0.614, fillOver2: 0.792 },
        { trade: '2', metric: '53', id: 2.033, area: 3.246, fill1: 1.720, fill2: 1.006, fillOver2: 1.298 },
        { trade: '2-1/2', metric: '63', id: 2.493, area: 4.881, fill1: 2.587, fill2: 1.513, fillOver2: 1.953 },
        { trade: '3', metric: '78', id: 3.085, area: 7.475, fill1: 3.962, fill2: 2.317, fillOver2: 2.990 },
        { trade: '3-1/2', metric: '91', id: 3.520, area: 9.731, fill1: 5.157, fill2: 3.017, fillOver2: 3.892 },
        { trade: '4', metric: '103', id: 4.020, area: 12.692, fill1: 6.727, fill2: 3.935, fillOver2: 5.077 },
      ],
    },
  };

  const conduitTypes = Object.keys(conduitData);

  const tableColors = {
    headerBg: '#8b5cf6',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#3b2d5e' : '#ede9fe',
    subHeaderText: isDarkMode ? '#c4b5fd' : '#5b21b6',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
  };

  const filteredConduitTypes = useMemo(() => {
    if (!searchTerm.trim()) return conduitTypes;
    const query = searchTerm.toLowerCase();
    return conduitTypes.filter(type => {
      const data = conduitData[type];
      return (
        type.toLowerCase().includes(query) ||
        data.name.toLowerCase().includes(query) ||
        data.sizes.some(s => s.trade.includes(query))
      );
    });
  }, [searchTerm]);

  const toggleConduit = (type) => {
    setExpandedConduit(expandedConduit === type ? null : type);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.mainBg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: tableColors.headerBg }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Chapter 9, Table 4</Text>
          <Text style={styles.headerSubtitle}>
            Dimensions and Percent Area of Conduit and Tubing
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowInfo(!showInfo)}
          style={styles.infoButton}
          activeOpacity={0.7}
        >
          <Info size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Info Panel */}
      {showInfo && (
        <View style={[styles.infoPanel, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.infoPanelTitle, { color: colors.text }]}>
            Column Definitions:
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • <Text style={{ fontWeight: '700' }}>ID</Text> - Internal Diameter (inches)
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • <Text style={{ fontWeight: '700' }}>Total Area</Text> - Total internal cross-sectional area (in²)
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • <Text style={{ fontWeight: '700' }}>1 Wire (53%)</Text> - Max area for 1 conductor
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • <Text style={{ fontWeight: '700' }}>2 Wires (31%)</Text> - Max area for 2 conductors
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • <Text style={{ fontWeight: '700' }}>Over 2 (40%)</Text> - Max area for 3+ conductors
          </Text>
          <Text style={[styles.infoPanelNote, { color: tableColors.headerBg }]}>
            Per NEC Chapter 9, Table 4 - 2023 Edition
          </Text>
        </View>
      )}

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.mainBg }]}>
        <View style={[styles.searchInputContainer, { 
          backgroundColor: colors.inputBg,
          borderColor: colors.border 
        }]}>
          <Search size={18} color={colors.subtext} style={styles.searchIcon} />
          <TextInput
            placeholder="Search conduit type or size..."
            placeholderTextColor={colors.subtext}
            value={searchTerm}
            onChangeText={setSearchTerm}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchTerm('')}
              style={styles.clearButton}
            >
              <X size={18} color={colors.subtext} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.contentScrollView}
        showsVerticalScrollIndicator={false}
      >
        {filteredConduitTypes.map((type) => {
          const data = conduitData[type];
          const isExpanded = expandedConduit === type;

          return (
            <View key={type} style={[styles.conduitSection, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              {/* Conduit Type Header */}
              <TouchableOpacity
                onPress={() => toggleConduit(type)}
                style={[styles.conduitHeader, { backgroundColor: tableColors.subHeaderBg }]}
                activeOpacity={0.7}
              >
                <View style={styles.conduitHeaderLeft}>
                  <Text style={[styles.conduitType, { color: tableColors.subHeaderText }]}>
                    {type}
                  </Text>
                  <Text style={[styles.conduitName, { color: colors.subtext }]}>
                    {data.name} (Article {data.article})
                  </Text>
                </View>
                {isExpanded ? (
                  <ChevronUp size={20} color={tableColors.subHeaderText} />
                ) : (
                  <ChevronDown size={20} color={tableColors.subHeaderText} />
                )}
              </TouchableOpacity>

              {/* Expanded Table */}
              {isExpanded && (
                <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                  <View style={styles.table}>
                    {/* Table Header */}
                    <View style={[styles.tableRow, styles.tableHeaderRow, { backgroundColor: tableColors.subHeaderBg }]}>
                      <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>Trade{'\n'}Size</Text>
                      </View>
                      <View style={[styles.cell, styles.metricCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>Metric</Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>ID{'\n'}(in.)</Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>Total{'\n'}Area</Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>1 Wire{'\n'}(53%)</Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>2 Wires{'\n'}(31%)</Text>
                      </View>
                      <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                        <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>Over 2{'\n'}(40%)</Text>
                      </View>
                    </View>

                    {/* Table Rows */}
                    {data.sizes.map((row, index) => (
                      <View 
                        key={row.trade}
                        style={[
                          styles.tableRow,
                          { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                        ]}
                      >
                        <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[styles.sizeCellText, { color: tableColors.cellText }]}>{row.trade}"</Text>
                        </View>
                        <View style={[styles.cell, styles.metricCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[styles.cellText, { color: colors.subtext }]}>{row.metric}</Text>
                        </View>
                        <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[styles.cellText, { color: tableColors.cellText }]}>{row.id.toFixed(3)}</Text>
                        </View>
                        <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[styles.cellText, { color: tableColors.cellText }]}>{row.area.toFixed(3)}</Text>
                        </View>
                        <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[styles.cellText, { color: tableColors.cellText }]}>{row.fill1.toFixed(3)}</Text>
                        </View>
                        <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[styles.cellText, { color: tableColors.cellText }]}>{row.fill2.toFixed(3)}</Text>
                        </View>
                        <View style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                          <Text style={[styles.cellText, { color: tableColors.cellText }]}>{row.fillOver2.toFixed(3)}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              )}
            </View>
          );
        })}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            {filteredConduitTypes.length} conduit type(s) shown
          </Text>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Tap a conduit type to expand • Scroll horizontally for all columns
          </Text>
        </View>

        {/* Bottom padding */}
        <View style={{ height: 100 }} />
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
    fontSize: 11,
    marginTop: 2,
    lineHeight: 14,
  },
  infoButton: {
    padding: 8,
  },
  infoPanel: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  infoPanelTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  infoPanelText: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 4,
  },
  infoPanelNote: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },
  searchContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
  },
  clearButton: {
    padding: 4,
  },
  contentScrollView: {
    flex: 1,
    paddingHorizontal: 12,
  },
  conduitSection: {
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  conduitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  conduitHeaderLeft: {
    flex: 1,
  },
  conduitType: {
    fontSize: 16,
    fontWeight: '700',
  },
  conduitName: {
    fontSize: 12,
    marginTop: 2,
  },
  table: {
    minWidth: '100%',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableHeaderRow: {
    minHeight: 44,
  },
  cell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  sizeCell: {
    width: 65,
  },
  metricCell: {
    width: 50,
  },
  dataCell: {
    width: 65,
  },
  headerCellText: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 13,
  },
  sizeCellText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  cellText: {
    fontSize: 12,
    textAlign: 'center',
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    marginBottom: 4,
  },
  footerNote: {
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default Table9_4;