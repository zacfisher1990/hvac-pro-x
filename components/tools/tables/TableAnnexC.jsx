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
import { ChevronLeft, Search, X, Info } from 'lucide-react-native';
import { getColors } from '../../../constants/theme';

const TableAnnexC = ({ isDarkMode = false, onBack }) => {
  const [selectedConduit, setSelectedConduit] = useState('EMT');
  const [selectedWireType, setSelectedWireType] = useState('THHN/THWN-2');
  const [showInfo, setShowInfo] = useState(false);

  const colors = getColors(isDarkMode);

  // Annex C - Maximum Number of Conductors in Conduit
  // Data for THHN/THWN-2 (most common) - other wire types have similar patterns
  const annexCData = {
    'EMT': {
      name: 'Electrical Metallic Tubing',
      table: 'C.1',
      wireTypes: {
        'THHN/THWN-2': {
          '14': { '1/2': 12, '3/4': 22, '1': 35, '1-1/4': 61, '1-1/2': 84, '2': 138, '2-1/2': 241, '3': 364, '3-1/2': 476, '4': 608 },
          '12': { '1/2': 9, '3/4': 16, '1': 26, '1-1/4': 45, '1-1/2': 61, '2': 101, '2-1/2': 176, '3': 266, '3-1/2': 347, '4': 443 },
          '10': { '1/2': 5, '3/4': 10, '1': 16, '1-1/4': 28, '1-1/2': 39, '2': 64, '2-1/2': 111, '3': 168, '3-1/2': 219, '4': 280 },
          '8': { '1/2': 3, '3/4': 6, '1': 9, '1-1/4': 16, '1-1/2': 22, '2': 36, '2-1/2': 64, '3': 97, '3-1/2': 126, '4': 161 },
          '6': { '1/2': 1, '3/4': 4, '1': 6, '1-1/4': 11, '1-1/2': 16, '2': 26, '2-1/2': 46, '3': 69, '3-1/2': 90, '4': 115 },
          '4': { '1/2': 1, '3/4': 2, '1': 4, '1-1/4': 7, '1-1/2': 10, '2': 16, '2-1/2': 28, '3': 43, '3-1/2': 56, '4': 71 },
          '3': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 6, '1-1/2': 8, '2': 13, '2-1/2': 24, '3': 36, '3-1/2': 47, '4': 60 },
          '2': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 7, '2': 11, '2-1/2': 20, '3': 30, '3-1/2': 39, '4': 50 },
          '1': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 5, '2': 8, '2-1/2': 14, '3': 22, '3-1/2': 28, '4': 36 },
          '1/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 7, '2-1/2': 12, '3': 18, '3-1/2': 24, '4': 31 },
          '2/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 3, '2': 6, '2-1/2': 10, '3': 15, '3-1/2': 20, '4': 26 },
          '3/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 5, '2-1/2': 8, '3': 13, '3-1/2': 17, '4': 21 },
          '4/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 4, '2-1/2': 7, '3': 10, '3-1/2': 14, '4': 17 },
          '250': { '1/2': 0, '3/4': 0, '1': 0, '1-1/4': 1, '1-1/2': 1, '2': 3, '2-1/2': 5, '3': 8, '3-1/2': 11, '4': 14 },
          '300': { '1/2': 0, '3/4': 0, '1': 0, '1-1/4': 1, '1-1/2': 1, '2': 3, '2-1/2': 5, '3': 7, '3-1/2': 9, '4': 12 },
          '350': { '1/2': 0, '3/4': 0, '1': 0, '1-1/4': 1, '1-1/2': 1, '2': 2, '2-1/2': 4, '3': 6, '3-1/2': 8, '4': 10 },
          '400': { '1/2': 0, '3/4': 0, '1': 0, '1-1/4': 1, '1-1/2': 1, '2': 1, '2-1/2': 3, '3': 5, '3-1/2': 7, '4': 9 },
          '500': { '1/2': 0, '3/4': 0, '1': 0, '1-1/4': 0, '1-1/2': 1, '2': 1, '2-1/2': 3, '3': 4, '3-1/2': 6, '4': 7 },
        },
        'XHHW': {
          '14': { '1/2': 9, '3/4': 16, '1': 26, '1-1/4': 45, '1-1/2': 61, '2': 101, '2-1/2': 176, '3': 266, '3-1/2': 347, '4': 443 },
          '12': { '1/2': 7, '3/4': 12, '1': 20, '1-1/4': 35, '1-1/2': 47, '2': 78, '2-1/2': 136, '3': 206, '3-1/2': 269, '4': 344 },
          '10': { '1/2': 5, '3/4': 9, '1': 15, '1-1/4': 26, '1-1/2': 35, '2': 58, '2-1/2': 101, '3': 153, '3-1/2': 200, '4': 256 },
          '8': { '1/2': 3, '3/4': 5, '1': 8, '1-1/4': 15, '1-1/2': 20, '2': 33, '2-1/2': 58, '3': 88, '3-1/2': 115, '4': 147 },
          '6': { '1/2': 1, '3/4': 4, '1': 6, '1-1/4': 10, '1-1/2': 14, '2': 24, '2-1/2': 41, '3': 62, '3-1/2': 81, '4': 104 },
          '4': { '1/2': 1, '3/4': 2, '1': 4, '1-1/4': 7, '1-1/2': 10, '2': 16, '2-1/2': 29, '3': 44, '3-1/2': 57, '4': 73 },
          '3': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 6, '1-1/2': 8, '2': 14, '2-1/2': 24, '3': 37, '3-1/2': 48, '4': 61 },
          '2': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 7, '2': 11, '2-1/2': 20, '3': 31, '3-1/2': 40, '4': 51 },
          '1': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 4, '1-1/2': 5, '2': 8, '2-1/2': 15, '3': 22, '3-1/2': 29, '4': 37 },
          '1/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 7, '2-1/2': 12, '3': 19, '3-1/2': 24, '4': 31 },
          '2/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 4, '2': 6, '2-1/2': 10, '3': 16, '3-1/2': 20, '4': 26 },
          '3/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 5, '2-1/2': 8, '3': 13, '3-1/2': 17, '4': 22 },
          '4/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 4, '2-1/2': 7, '3': 11, '3-1/2': 14, '4': 18 },
        },
      },
    },
    'IMC': {
      name: 'Intermediate Metal Conduit',
      table: 'C.4',
      wireTypes: {
        'THHN/THWN-2': {
          '14': { '1/2': 13, '3/4': 23, '1': 38, '1-1/4': 66, '1-1/2': 89, '2': 145, '2-1/2': 206, '3': 317, '3-1/2': 424, '4': 545 },
          '12': { '1/2': 10, '3/4': 17, '1': 28, '1-1/4': 48, '1-1/2': 65, '2': 106, '2-1/2': 150, '3': 231, '3-1/2': 309, '4': 398 },
          '10': { '1/2': 6, '3/4': 11, '1': 17, '1-1/4': 30, '1-1/2': 41, '2': 67, '2-1/2': 95, '3': 146, '3-1/2': 195, '4': 251 },
          '8': { '1/2': 3, '3/4': 6, '1': 10, '1-1/4': 17, '1-1/2': 24, '2': 38, '2-1/2': 55, '3': 84, '3-1/2': 112, '4': 145 },
          '6': { '1/2': 2, '3/4': 4, '1': 7, '1-1/4': 12, '1-1/2': 17, '2': 27, '2-1/2': 39, '3': 60, '3-1/2': 80, '4': 103 },
          '4': { '1/2': 1, '3/4': 3, '1': 4, '1-1/4': 8, '1-1/2': 10, '2': 17, '2-1/2': 24, '3': 37, '3-1/2': 50, '4': 64 },
          '3': { '1/2': 1, '3/4': 2, '1': 4, '1-1/4': 6, '1-1/2': 9, '2': 14, '2-1/2': 20, '3': 31, '3-1/2': 42, '4': 54 },
          '2': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 7, '2': 12, '2-1/2': 17, '3': 26, '3-1/2': 35, '4': 45 },
          '1': { '1/2': 1, '3/4': 1, '1': 1, '1-1/4': 4, '1-1/2': 5, '2': 8, '2-1/2': 12, '3': 19, '3-1/2': 25, '4': 33 },
          '1/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 7, '2-1/2': 10, '3': 16, '3-1/2': 21, '4': 28 },
          '2/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 4, '2': 6, '2-1/2': 9, '3': 13, '3-1/2': 18, '4': 23 },
          '3/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 5, '2-1/2': 7, '3': 11, '3-1/2': 15, '4': 19 },
          '4/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 4, '2-1/2': 6, '3': 9, '3-1/2': 12, '4': 16 },
        },
      },
    },
    'RMC': {
      name: 'Rigid Metal Conduit',
      table: 'C.8',
      wireTypes: {
        'THHN/THWN-2': {
          '14': { '1/2': 12, '3/4': 21, '1': 35, '1-1/4': 61, '1-1/2': 83, '2': 136, '2-1/2': 195, '3': 300, '3-1/2': 401, '4': 514 },
          '12': { '1/2': 9, '3/4': 16, '1': 26, '1-1/4': 44, '1-1/2': 60, '2': 99, '2-1/2': 142, '3': 219, '3-1/2': 292, '4': 375 },
          '10': { '1/2': 5, '3/4': 10, '1': 16, '1-1/4': 28, '1-1/2': 38, '2': 63, '2-1/2': 90, '3': 138, '3-1/2': 185, '4': 237 },
          '8': { '1/2': 3, '3/4': 6, '1': 9, '1-1/4': 16, '1-1/2': 22, '2': 36, '2-1/2': 52, '3': 80, '3-1/2': 106, '4': 137 },
          '6': { '1/2': 1, '3/4': 4, '1': 7, '1-1/4': 11, '1-1/2': 16, '2': 26, '2-1/2': 37, '3': 57, '3-1/2': 76, '4': 98 },
          '4': { '1/2': 1, '3/4': 2, '1': 4, '1-1/4': 7, '1-1/2': 10, '2': 16, '2-1/2': 23, '3': 35, '3-1/2': 47, '4': 60 },
          '3': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 6, '1-1/2': 8, '2': 13, '2-1/2': 19, '3': 30, '3-1/2': 40, '4': 51 },
          '2': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 7, '2': 11, '2-1/2': 16, '3': 25, '3-1/2': 33, '4': 43 },
          '1': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 5, '2': 8, '2-1/2': 11, '3': 18, '3-1/2': 24, '4': 31 },
          '1/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 7, '2-1/2': 10, '3': 15, '3-1/2': 20, '4': 26 },
          '2/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 3, '2': 6, '2-1/2': 8, '3': 13, '3-1/2': 17, '4': 22 },
          '3/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 5, '2-1/2': 7, '3': 10, '3-1/2': 14, '4': 18 },
          '4/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 4, '2-1/2': 6, '3': 9, '3-1/2': 11, '4': 15 },
        },
      },
    },
    'PVC-40': {
      name: 'PVC Schedule 40',
      table: 'C.10',
      wireTypes: {
        'THHN/THWN-2': {
          '14': { '1/2': 11, '3/4': 20, '1': 32, '1-1/4': 57, '1-1/2': 77, '2': 127, '2-1/2': 182, '3': 282, '3-1/2': 378, '4': 487 },
          '12': { '1/2': 8, '3/4': 15, '1': 24, '1-1/4': 42, '1-1/2': 56, '2': 93, '2-1/2': 133, '3': 206, '3-1/2': 276, '4': 355 },
          '10': { '1/2': 5, '3/4': 9, '1': 15, '1-1/4': 26, '1-1/2': 36, '2': 59, '2-1/2': 84, '3': 130, '3-1/2': 174, '4': 224 },
          '8': { '1/2': 3, '3/4': 5, '1': 9, '1-1/4': 15, '1-1/2': 20, '2': 34, '2-1/2': 48, '3': 75, '3-1/2': 100, '4': 129 },
          '6': { '1/2': 1, '3/4': 4, '1': 6, '1-1/4': 11, '1-1/2': 15, '2': 24, '2-1/2': 35, '3': 54, '3-1/2': 72, '4': 92 },
          '4': { '1/2': 1, '3/4': 2, '1': 4, '1-1/4': 7, '1-1/2': 9, '2': 15, '2-1/2': 21, '3': 33, '3-1/2': 44, '4': 57 },
          '3': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 6, '1-1/2': 8, '2': 13, '2-1/2': 18, '3': 28, '3-1/2': 37, '4': 48 },
          '2': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 6, '2': 11, '2-1/2': 15, '3': 23, '3-1/2': 31, '4': 40 },
          '1': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 5, '2': 8, '2-1/2': 11, '3': 17, '3-1/2': 23, '4': 29 },
          '1/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 6, '2-1/2': 9, '3': 14, '3-1/2': 19, '4': 25 },
          '2/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 3, '2': 5, '2-1/2': 8, '3': 12, '3-1/2': 16, '4': 21 },
          '3/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 4, '2-1/2': 6, '3': 10, '3-1/2': 13, '4': 17 },
          '4/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 4, '2-1/2': 5, '3': 8, '3-1/2': 11, '4': 14 },
        },
      },
    },
    'PVC-80': {
      name: 'PVC Schedule 80',
      table: 'C.11',
      wireTypes: {
        'THHN/THWN-2': {
          '14': { '1/2': 8, '3/4': 15, '1': 26, '1-1/4': 48, '1-1/2': 66, '2': 111, '2-1/2': 159, '3': 250, '3-1/2': 338, '4': 437 },
          '12': { '1/2': 6, '3/4': 11, '1': 19, '1-1/4': 35, '1-1/2': 48, '2': 81, '2-1/2': 116, '3': 182, '3-1/2': 246, '4': 319 },
          '10': { '1/2': 4, '3/4': 7, '1': 12, '1-1/4': 22, '1-1/2': 31, '2': 51, '2-1/2': 73, '3': 115, '3-1/2': 156, '4': 202 },
          '8': { '1/2': 1, '3/4': 4, '1': 7, '1-1/4': 13, '1-1/2': 17, '2': 30, '2-1/2': 42, '3': 66, '3-1/2': 90, '4': 116 },
          '6': { '1/2': 1, '3/4': 3, '1': 5, '1-1/4': 9, '1-1/2': 12, '2': 21, '2-1/2': 30, '3': 47, '3-1/2': 64, '4': 83 },
          '4': { '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 6, '1-1/2': 8, '2': 13, '2-1/2': 19, '3': 29, '3-1/2': 40, '4': 51 },
          '3': { '1/2': 0, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 6, '2': 11, '2-1/2': 16, '3': 25, '3-1/2': 33, '4': 43 },
          '2': { '1/2': 0, '3/4': 1, '1': 2, '1-1/4': 4, '1-1/2': 5, '2': 9, '2-1/2': 13, '3': 21, '3-1/2': 28, '4': 36 },
          '1': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 7, '2-1/2': 10, '3': 15, '3-1/2': 20, '4': 26 },
          '1/0': { '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 3, '2': 6, '2-1/2': 8, '3': 13, '3-1/2': 17, '4': 22 },
          '2/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 5, '2-1/2': 7, '3': 11, '3-1/2': 14, '4': 18 },
          '3/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 4, '2-1/2': 5, '3': 9, '3-1/2': 12, '4': 15 },
          '4/0': { '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 1, '2': 3, '2-1/2': 4, '3': 7, '3-1/2': 10, '4': 12 },
        },
      },
    },
    'FMC': {
      name: 'Flexible Metal Conduit',
      table: 'C.3',
      wireTypes: {
        'THHN/THWN-2': {
          '14': { '3/8': 4, '1/2': 12, '3/4': 20, '1': 32, '1-1/4': 50, '1-1/2': 72, '2': 126, '2-1/2': 190, '3': 273, '3-1/2': 372, '4': 486 },
          '12': { '3/8': 3, '1/2': 9, '3/4': 15, '1': 24, '1-1/4': 37, '1-1/2': 53, '2': 92, '2-1/2': 139, '3': 200, '3-1/2': 272, '4': 355 },
          '10': { '3/8': 1, '1/2': 5, '3/4': 9, '1': 15, '1-1/4': 23, '1-1/2': 33, '2': 58, '2-1/2': 87, '3': 126, '3-1/2': 171, '4': 224 },
          '8': { '3/8': 1, '1/2': 3, '3/4': 5, '1': 9, '1-1/4': 13, '1-1/2': 19, '2': 34, '2-1/2': 51, '3': 73, '3-1/2': 99, '4': 129 },
          '6': { '3/8': 1, '1/2': 1, '3/4': 4, '1': 6, '1-1/4': 10, '1-1/2': 14, '2': 24, '2-1/2': 36, '3': 52, '3-1/2': 71, '4': 92 },
          '4': { '3/8': 0, '1/2': 1, '3/4': 2, '1': 4, '1-1/4': 6, '1-1/2': 9, '2': 15, '2-1/2': 22, '3': 32, '3-1/2': 44, '4': 57 },
          '3': { '3/8': 0, '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 7, '2': 13, '2-1/2': 19, '3': 27, '3-1/2': 37, '4': 48 },
          '2': { '3/8': 0, '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 4, '1-1/2': 6, '2': 11, '2-1/2': 16, '3': 23, '3-1/2': 31, '4': 40 },
          '1': { '3/8': 0, '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 8, '2-1/2': 11, '3': 16, '3-1/2': 22, '4': 29 },
          '1/0': { '3/8': 0, '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 4, '2': 6, '2-1/2': 10, '3': 14, '3-1/2': 19, '4': 25 },
          '2/0': { '3/8': 0, '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 5, '2-1/2': 8, '3': 12, '3-1/2': 16, '4': 21 },
          '3/0': { '3/8': 0, '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 4, '2-1/2': 7, '3': 10, '3-1/2': 13, '4': 17 },
          '4/0': { '3/8': 0, '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 1, '2': 3, '2-1/2': 5, '3': 8, '3-1/2': 11, '4': 14 },
        },
      },
    },
    'LFMC': {
      name: 'Liquidtight Flexible Metal Conduit',
      table: 'C.5',
      wireTypes: {
        'THHN/THWN-2': {
          '14': { '3/8': 4, '1/2': 9, '3/4': 17, '1': 27, '1-1/4': 47, '1-1/2': 61, '2': 100, '2-1/2': 151, '3': 231, '3-1/2': 300, '4': 392 },
          '12': { '3/8': 3, '1/2': 7, '3/4': 12, '1': 20, '1-1/4': 34, '1-1/2': 45, '2': 73, '2-1/2': 110, '3': 169, '3-1/2': 219, '4': 286 },
          '10': { '3/8': 1, '1/2': 4, '3/4': 8, '1': 13, '1-1/4': 22, '1-1/2': 28, '2': 46, '2-1/2': 69, '3': 106, '3-1/2': 138, '4': 180 },
          '8': { '3/8': 1, '1/2': 2, '3/4': 4, '1': 7, '1-1/4': 12, '1-1/2': 16, '2': 27, '2-1/2': 40, '3': 61, '3-1/2': 80, '4': 104 },
          '6': { '3/8': 1, '1/2': 1, '3/4': 3, '1': 5, '1-1/4': 9, '1-1/2': 12, '2': 19, '2-1/2': 29, '3': 44, '3-1/2': 57, '4': 75 },
          '4': { '3/8': 0, '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 7, '2': 12, '2-1/2': 18, '3': 27, '3-1/2': 35, '4': 46 },
          '3': { '3/8': 0, '1/2': 1, '3/4': 1, '1': 3, '1-1/4': 5, '1-1/2': 6, '2': 10, '2-1/2': 15, '3': 23, '3-1/2': 30, '4': 39 },
          '2': { '3/8': 0, '1/2': 1, '3/4': 1, '1': 2, '1-1/4': 4, '1-1/2': 5, '2': 8, '2-1/2': 12, '3': 19, '3-1/2': 25, '4': 33 },
          '1': { '3/8': 0, '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 3, '1-1/2': 4, '2': 6, '2-1/2': 9, '3': 14, '3-1/2': 18, '4': 24 },
          '1/0': { '3/8': 0, '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 2, '1-1/2': 3, '2': 5, '2-1/2': 8, '3': 12, '3-1/2': 15, '4': 20 },
          '2/0': { '3/8': 0, '1/2': 0, '3/4': 1, '1': 1, '1-1/4': 1, '1-1/2': 3, '2': 4, '2-1/2': 6, '3': 10, '3-1/2': 13, '4': 17 },
          '3/0': { '3/8': 0, '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 2, '2': 3, '2-1/2': 5, '3': 8, '3-1/2': 10, '4': 14 },
          '4/0': { '3/8': 0, '1/2': 0, '3/4': 0, '1': 1, '1-1/4': 1, '1-1/2': 1, '2': 3, '2-1/2': 4, '3': 7, '3-1/2': 9, '4': 11 },
        },
      },
    },
  };

  const conduitTypes = Object.keys(annexCData);
  const currentConduitData = annexCData[selectedConduit];
  const wireTypes = Object.keys(currentConduitData?.wireTypes || {});
  const currentWireData = currentConduitData?.wireTypes[selectedWireType];
  const wireSizes = currentWireData ? Object.keys(currentWireData) : [];
  const conduitSizes = currentWireData && wireSizes.length > 0 
    ? Object.keys(currentWireData[wireSizes[0]]) 
    : [];

  const tableColors = {
    headerBg: '#8b5cf6',
    headerText: 'white',
    subHeaderBg: isDarkMode ? '#3b2d5e' : '#ede9fe',
    subHeaderText: isDarkMode ? '#c4b5fd' : '#5b21b6',
    rowBg: isDarkMode ? '#1f2937' : '#ffffff',
    rowAltBg: isDarkMode ? '#111827' : '#f8fafc',
    cellBorder: isDarkMode ? '#374151' : '#e5e7eb',
    cellText: isDarkMode ? '#e5e5e5' : '#111827',
    highlightBg: isDarkMode ? '#065f46' : '#d1fae5',
    highlightText: isDarkMode ? '#34d399' : '#047857',
    zeroText: isDarkMode ? '#6b7280' : '#9ca3af',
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
          <Text style={styles.headerTitle}>Annex C Tables</Text>
          <Text style={styles.headerSubtitle}>
            Maximum Number of Conductors in Conduit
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
            About Annex C:
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • Pre-calculated maximum conductors based on 40% fill (3+ conductors)
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • For same-size, same-insulation conductors only
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • For mixed sizes, use Tables 4 & 5 for manual calculation
          </Text>
          <Text style={[styles.infoPanelText, { color: colors.subtext }]}>
            • 0 = Cannot fit this conductor in this conduit size
          </Text>
          <Text style={[styles.infoPanelNote, { color: tableColors.headerBg }]}>
            Per NEC Annex C - 2023 Edition
          </Text>
        </View>
      )}

      <ScrollView 
        style={styles.contentScrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Selector Section */}
        <View style={[styles.selectorCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          {/* Conduit Type Selector */}
          <View style={styles.selectorSection}>
            <Text style={[styles.selectorLabel, { color: colors.text }]}>Conduit Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.selectorRow}>
                {conduitTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setSelectedConduit(type)}
                    style={[
                      styles.selectorButton,
                      { 
                        backgroundColor: selectedConduit === type 
                          ? tableColors.headerBg 
                          : (isDarkMode ? '#374151' : '#f3f4f6'),
                        borderColor: selectedConduit === type 
                          ? tableColors.headerBg 
                          : colors.border,
                      }
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.selectorButtonText,
                      { color: selectedConduit === type ? 'white' : colors.text }
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Wire Type Selector */}
          <View style={styles.selectorSection}>
            <Text style={[styles.selectorLabel, { color: colors.text }]}>Wire Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.selectorRow}>
                {wireTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setSelectedWireType(type)}
                    style={[
                      styles.selectorButton,
                      { 
                        backgroundColor: selectedWireType === type 
                          ? tableColors.headerBg 
                          : (isDarkMode ? '#374151' : '#f3f4f6'),
                        borderColor: selectedWireType === type 
                          ? tableColors.headerBg 
                          : colors.border,
                      }
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.selectorButtonText,
                      { color: selectedWireType === type ? 'white' : colors.text }
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <Text style={[styles.tableRef, { color: colors.subtext }]}>
            {currentConduitData?.name} • Table {currentConduitData?.table}
          </Text>
        </View>

        {/* Data Table */}
        {currentWireData && (
          <View style={[styles.tableCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View style={styles.table}>
                {/* Header Row */}
                <View style={[styles.tableRow, styles.tableHeaderRow, { backgroundColor: tableColors.subHeaderBg }]}>
                  <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                    <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                      Wire{'\n'}Size
                    </Text>
                  </View>
                  {conduitSizes.map((size) => (
                    <View key={size} style={[styles.cell, styles.dataCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.headerCellText, { color: tableColors.subHeaderText }]}>
                        {size}"
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Data Rows */}
                {wireSizes.map((wireSize, index) => (
                  <View 
                    key={wireSize}
                    style={[
                      styles.tableRow,
                      { backgroundColor: index % 2 === 0 ? tableColors.rowBg : tableColors.rowAltBg }
                    ]}
                  >
                    <View style={[styles.cell, styles.sizeCell, { borderColor: tableColors.cellBorder }]}>
                      <Text style={[styles.sizeCellText, { color: tableColors.cellText }]}>
                        {wireSize}
                      </Text>
                    </View>
                    {conduitSizes.map((conduitSize) => {
                      const value = currentWireData[wireSize][conduitSize];
                      const isZero = value === 0;
                      const isHighValue = value >= 10;
                      return (
                        <View 
                          key={conduitSize} 
                          style={[
                            styles.cell, 
                            styles.dataCell, 
                            { 
                              borderColor: tableColors.cellBorder,
                              backgroundColor: isHighValue ? tableColors.highlightBg : undefined,
                            }
                          ]}
                        >
                          <Text style={[
                            styles.dataCellText, 
                            { 
                              color: isZero 
                                ? tableColors.zeroText 
                                : (isHighValue ? tableColors.highlightText : tableColors.cellText),
                              fontWeight: isHighValue ? '700' : '500',
                            }
                          ]}>
                            {value}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Quick Tips */}
        <View style={[styles.tipsCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.tipsTitle, { color: colors.text }]}>Quick Reference</Text>
          <Text style={[styles.tipsText, { color: colors.subtext }]}>
            • Most common residential: #12 or #14 THHN in 1/2" or 3/4" EMT
          </Text>
          <Text style={[styles.tipsText, { color: colors.subtext }]}>
            • 1/2" EMT: max 9 #12 THHN or 12 #14 THHN
          </Text>
          <Text style={[styles.tipsText, { color: colors.subtext }]}>
            • 3/4" EMT: max 16 #12 THHN or 22 #14 THHN
          </Text>
          <Text style={[styles.tipsText, { color: colors.subtext }]}>
            • Remember: Equipment grounds count toward fill!
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerNote, { color: colors.subtext }]}>
            Based on NEC 2023, Annex C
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
  contentScrollView: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  selectorCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  selectorSection: {
    marginBottom: 12,
  },
  selectorLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  selectorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  selectorButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  selectorButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tableRef: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  tableCard: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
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
    paddingHorizontal: 4,
  },
  sizeCell: {
    width: 55,
  },
  dataCell: {
    width: 45,
  },
  headerCellText: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 13,
  },
  sizeCellText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  dataCellText: {
    fontSize: 12,
    textAlign: 'center',
  },
  tipsCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 12,
    lineHeight: 20,
    marginBottom: 2,
  },
  footer: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  footerNote: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});

export default TableAnnexC;