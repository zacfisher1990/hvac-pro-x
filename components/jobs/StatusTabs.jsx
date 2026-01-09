import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react-native';

const StatusTabs = ({ 
  activeStatusTab, 
  setActiveStatusTab, 
  statusCounts, 
  colors 
}) => {
  const statusConfig = {
    'all': { color: '#3b82f6', icon: null },
    'scheduled': { color: '#6b7280', icon: Clock },
    'in-progress': { color: '#f59e0b', icon: AlertCircle },
    'completed': { color: '#10b981', icon: CheckCircle },
  };

  const tabs = [
    { id: 'all', label: 'All', count: statusCounts.all },
    { id: 'scheduled', label: 'Scheduled', count: statusCounts.scheduled || 0, Icon: Clock },
    { id: 'in-progress', label: 'In Progress', count: statusCounts['in-progress'] || 0, Icon: AlertCircle },
    { id: 'completed', label: 'Completed', count: statusCounts.completed || 0, Icon: CheckCircle },
  ];

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {tabs.map((tab, index) => {
        const isActive = activeStatusTab === tab.id;
        const config = statusConfig[tab.id];
        const Icon = tab.Icon;
        const isLast = index === tabs.length - 1;

        return (
          <Pressable
            key={tab.id}
            onPress={() => setActiveStatusTab(tab.id)}
            style={({ pressed }) => [
              styles.tab,
              {
                backgroundColor: isActive 
                  ? `${config.color}20` 
                  : (colors.text === '#e0e0e0' ? '#374151' : '#f3f4f6'),
                borderRightWidth: isLast ? 0 : 1,
                borderRightColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              }
            ]}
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
          </Pressable>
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
    paddingVertical: 6,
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

export default StatusTabs;