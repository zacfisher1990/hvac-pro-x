import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { 
  DollarSign, 
  Briefcase, 
  FileText, 
  Receipt, 
  Clock, 
  TrendingUp
} from 'lucide-react-native';

const AnalyticsDashboard = ({ analytics, colors, isDarkMode }) => {
  
  // Compact stat for the top row
  const MiniStat = ({ icon: Icon, label, value, subValue, color }) => (
    <View style={[styles.miniStat, { 
      backgroundColor: colors.cardBg,
      borderColor: colors.border 
    }]}>
      <View style={[styles.miniIconContainer, { backgroundColor: `${color}15` }]}>
        <Icon size={20} color={color} />
      </View>
      <Text style={[styles.miniValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.miniLabel, { color: colors.subtext }]}>{label}</Text>
      {subValue && (
        <Text style={[styles.miniSubValue, { color }]}>{subValue}</Text>
      )}
    </View>
  );

  // Combined Revenue + Hours card for a time period
  const PeriodCard = ({ title, period, revenue, hours }) => (
    <View style={[
      styles.periodCard, 
      { 
        backgroundColor: colors.cardBg,
        borderColor: colors.border 
      }
    ]}>
      <View style={styles.periodHeader}>
        <Text style={[styles.periodTitle, { color: colors.subtext }]}>
          {title}
        </Text>
        {period && (
          <Text style={[styles.periodSubtitle, { color: colors.subtext }]}>
            {period}
          </Text>
        )}
      </View>
      
      {/* Revenue Row */}
      <View style={styles.statRow}>
        <View style={styles.statIconLabel}>
          <DollarSign size={14} color="#10b981" />
          <Text style={[styles.statLabel, { color: colors.subtext }]}>revenue</Text>
        </View>
        <Text style={styles.revenueValue} numberOfLines={1}>
          ${revenue.toLocaleString()}
        </Text>
      </View>
      
      {/* Hours Row */}
      <View style={styles.statRow}>
        <View style={styles.statIconLabel}>
          <Clock size={14} color="#f59e0b" />
          <Text style={[styles.statLabel, { color: colors.subtext }]}>hours</Text>
        </View>
        <Text style={styles.hoursValue} numberOfLines={1}>
          {hours}
        </Text>
      </View>
    </View>
  );

  if (!analytics) return null;

  return (
    <View style={styles.container}>
      {/* Section Title */}
      <View style={styles.titleRow}>
        <TrendingUp size={22} color="#10b981" />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Analytics
        </Text>
      </View>

      {/* Top Stats Row - Jobs, Estimates, Invoices */}
      <View style={styles.miniStatsRow}>
        <MiniStat
          icon={Briefcase}
          label="Jobs"
          value={analytics.jobs?.total || 0}
          subValue={analytics.jobs?.completed ? `${analytics.jobs.completed} done` : null}
          color="#3b82f6"
        />
        <MiniStat
          icon={FileText}
          label="Estimates"
          value={analytics.estimates?.total || 0}
          subValue={analytics.estimates?.accepted ? `${analytics.estimates.accepted} accepted` : null}
          color="#8b5cf6"
        />
        <MiniStat
          icon={Receipt}
          label="Invoices"
          value={analytics.invoices?.total || 0}
          subValue={analytics.invoices?.paid ? `${analytics.invoices.paid} paid` : null}
          color="#10b981"
        />
      </View>

      {/* Time Period Cards - 2x2 grid */}
      <View style={styles.periodGrid}>
        <PeriodCard
          title="This Month"
          period={new Date().toLocaleDateString('en-US', { month: 'long' })}
          revenue={analytics.revenue?.month || 0}
          hours={analytics.hours?.month?.formatted || '0h'}
        />
        <PeriodCard
          title="This Week"
          period="Sun - Today"
          revenue={analytics.revenue?.week || 0}
          hours={analytics.hours?.week?.formatted || '0h'}
        />
        <PeriodCard
          title="This Year"
          period={new Date().getFullYear().toString()}
          revenue={analytics.revenue?.year || 0}
          hours={analytics.hours?.year?.formatted || '0h'}
        />
        <PeriodCard
          title="All Time"
          period="Total"
          revenue={analytics.revenue?.allTime || 0}
          hours={analytics.hours?.allTime?.formatted || '0h'}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  
  // Mini stats row
  miniStatsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  miniStat: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
  miniIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  miniValue: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  miniSubValue: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },

  // Period cards grid
  periodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  periodCard: {
    width: '48.5%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  periodHeader: {
    marginBottom: 10,
  },
  periodTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  periodSubtitle: {
    fontSize: 10,
    marginTop: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  statIconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  revenueValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10b981',
  },
  hoursValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f59e0b',
  },
});

export default AnalyticsDashboard;