import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FileText, DollarSign, CheckCircle } from 'lucide-react-native';

const InvoiceStatusTabs = ({ 
  statusFilter,
  setStatusFilter,
  statusCounts, 
  colors 
}) => {
  const statusConfig = {
    'all': {
      color: '#3b82f6',
      icon: null
    },
    'Draft': { 
      color: '#6b7280',
      icon: FileText
    },
    'Pending': { 
      color: '#f59e0b',
      icon: DollarSign
    },
    'Paid': { 
      color: '#10b981',
      icon: CheckCircle
    }
  };

  const tabs = [
    { id: 'all', label: 'All', count: statusCounts.all },
    { id: 'Draft', label: 'Draft', count: statusCounts.Draft, Icon: FileText },
    { id: 'Pending', label: 'Pending', count: statusCounts.Pending, Icon: DollarSign },
    { id: 'Paid', label: 'Paid', count: statusCounts.Paid, Icon: CheckCircle },
  ];

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {tabs.map((tab, index) => {
        const isActive = statusFilter === tab.id;
        const config = statusConfig[tab.id];
        const Icon = tab.Icon;
        const isLast = index === tabs.length - 1;

        return (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setStatusFilter(tab.id)}
            style={[
              styles.tab,
              {
                backgroundColor: isActive 
                  ? `${config.color}20` 
                  : (colors.text === '#e0e0e0' ? '#374151' : '#f3f4f6'),
                borderRightWidth: isLast ? 0 : 1,
                borderRightColor: colors.border,
              }
            ]}
            activeOpacity={0.7}
          >
            <View style={styles.tabContent}>
              {Icon && (
                <Icon 
                  size={12} 
                  color={isActive ? config.color : colors.text} 
                />
              )}
              {tab.id === 'all' ? (
                <Text style={[
                  styles.tabLabel,
                  { color: isActive ? config.color : colors.text }
                ]}>
                  All
                </Text>
              ) : null}
              <View style={[
                styles.badge,
                {
                  backgroundColor: isActive ? config.color : colors.cardBg,
                }
              ]}>
                <Text style={[
                  styles.badgeText,
                  { color: isActive ? 'white' : colors.subtext }
                ]}>
                  {tab.count}
                </Text>
              </View>
            </View>
            {tab.id !== 'all' && (
              <Text style={[
                styles.statusLabel,
                { color: isActive ? config.color : colors.text }
              ]}>
                {tab.label}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,  // Reduced from 8 to match 48px height
    paddingHorizontal: 4,
    gap: 4,
  },
  tabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 16,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
});

export default InvoiceStatusTabs;