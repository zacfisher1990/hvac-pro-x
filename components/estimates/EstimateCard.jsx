import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet,
  Pressable,
  Modal,
  TouchableOpacity as RNTouchableOpacity
} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { 
  Trash2, 
  Edit, 
  Send, 
  ChevronDown, 
  ChevronUp, 
  XCircle,
  Check,
  Camera
} from 'lucide-react-native';
import { getColors } from '../../constants/theme';
import { formatDate } from '../../utils/dateUtils';
import PhotoGallery from '../jobs/PhotoGallery';

const EstimateCard = ({ 
  estimate, 
  isDarkMode, 
  onEdit, 
  onDelete, 
  onSendEstimate,
  onUpdateStatus,
  onOpenPhotoFullscreen,
  colors 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  // Use provided colors from parent, or get from theme
  const cardColors = colors || getColors(isDarkMode);
  
  // Check if estimate has photos
  const hasPhotos = estimate.photos && estimate.photos.length > 0;

  // Status configuration
  const statusConfig = {
    'Draft': { 
      color: '#6b7280', 
      label: 'Draft',
      bgColor: '#f3f4f6'
    },
    'Pending': { 
      color: '#f59e0b',
      label: 'Pending',
      bgColor: '#fef3c7'
    },
    'Accepted': { 
      color: '#10b981', 
      label: 'Accepted',
      bgColor: '#d1fae5'
    },
    'Rejected': { 
      color: '#ef4444', 
      label: 'Rejected',
      bgColor: '#fee2e2'
    }
  };

  const currentStatus = estimate.status || 'Draft';
  const statusStyle = statusConfig[currentStatus] || statusConfig['Draft'];
  const isRejected = currentStatus === 'Rejected';

  const handleStatusSelect = (status) => {
    if (onUpdateStatus) {
      onUpdateStatus(estimate.id, status);
    }
    setStatusDropdownOpen(false);
  };

  return (
    <View style={[styles.card, { backgroundColor: cardColors.cardBg, borderColor: cardColors.border }]}>
      {/* Header - Always visible */}
      <TouchableOpacity 
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
        activeOpacity={0.7}
      >
        {/* Left side - Estimate Number and Name on same line */}
        <View style={styles.headerLeft}>
          <View style={styles.titleRow}>
            <Text style={[styles.estimateNumber, { color: cardColors.subtext }]}>
              {estimate.estimateNumber || 'EST-000'}
            </Text>
            <Text style={[styles.separator, { color: cardColors.subtext }]}>·</Text>
            <Text style={[styles.estimateName, { color: cardColors.text }]} numberOfLines={1}>
              {estimate.name}
            </Text>
            {hasPhotos && (
              <Camera size={12} color={cardColors.subtext} style={{ opacity: 0.7 }} />
            )}
            {isExpanded ? (
              <ChevronUp size={16} color={cardColors.text} />
            ) : (
              <ChevronDown size={16} color={cardColors.text} />
            )}
          </View>
        </View>

        {/* Status Badges */}
        <View style={styles.statusContainer}>
          {isRejected && (
            <View style={styles.rejectedBadge}>
              <XCircle size={10} color="#991b1b" />
            </View>
          )}

          <TouchableOpacity
            onPress={() => setStatusDropdownOpen(true)}
            style={[styles.statusBadge, { backgroundColor: `${statusStyle.color}15` }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {statusStyle.label}
            </Text>
            <ChevronDown size={10} color={statusStyle.color} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* Date and Amount */}
      <TouchableOpacity 
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.summaryRow}
        activeOpacity={0.7}
      >
        <Text style={[styles.date, { color: cardColors.subtext }]}>
          {formatDate(estimate.createdAt)}
        </Text>
        <Text style={[styles.total, { color: cardColors.text }]}>
          ${Number(estimate.total || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}
        </Text>
      </TouchableOpacity>

      {/* Expanded Details */}
      {isExpanded && (
        <View style={[styles.expandedContent, { borderTopColor: cardColors.border }]}>
          {/* Send History */}
          {estimate.lastSentAt && (
            <View style={[styles.sentHistory, { backgroundColor: isDarkMode ? '#1a3a1a' : '#f0fdf4' }]}>
              <Check size={14} color={isDarkMode ? '#86efac' : '#166534'} />
              <View style={styles.sentHistoryText}>
                <Text style={[styles.sentTitle, { color: isDarkMode ? '#86efac' : '#166534' }]}>
                  Sent {estimate.sentCount > 1 ? `${estimate.sentCount} times` : 'once'}
                </Text>
                <Text style={[styles.sentDetails, { color: isDarkMode ? '#86efac' : '#166534' }]}>
                  Last sent to {estimate.lastSentTo}
                </Text>
              </View>
            </View>
          )}

          {/* Labor Details */}
          {estimate.laborHours && estimate.laborRate && (
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: cardColors.subtext }]}>
                Labor: {estimate.laborHours}h × ${estimate.laborRate}/hr
              </Text>
              <Text style={[styles.detailValue, { color: cardColors.subtext }]}>
                ${(estimate.laborHours * estimate.laborRate).toFixed(2)}
              </Text>
            </View>
          )}

          {/* Materials List */}
          {estimate.materials && estimate.materials.length > 0 && (
            <View style={styles.materialsList}>
              {estimate.materials.map((item, index) => (
                <View key={index} style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: cardColors.subtext }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.detailValue, { color: cardColors.subtext }]}>
                    ${parseFloat(item.cost || 0).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Notes */}
          {estimate.notes && (
            <View style={[styles.notesBox, { backgroundColor: cardColors.mainBg }]}>
              <Text style={[styles.notesText, { color: cardColors.text }]}>
                {estimate.notes}
              </Text>
            </View>
          )}

          {/* Photo Gallery */}
          {hasPhotos && (
            <PhotoGallery
              photos={estimate.photos}
              isDarkMode={isDarkMode}
              colors={cardColors}
              onOpenFullscreen={onOpenPhotoFullscreen}
            />
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <RNTouchableOpacity
              onPress={() => onEdit(estimate)}
              style={styles.editButton}
              activeOpacity={0.8}
            >
              <Edit size={14} color="white" />
              <Text style={styles.editButtonText}>Edit</Text>
            </RNTouchableOpacity>

            {onSendEstimate && (
              <RNTouchableOpacity
                onPress={() => onSendEstimate(estimate)}
                style={styles.sendButton}
                activeOpacity={0.8}
              >
                <Send size={14} color="white" />
                <Text style={styles.sendButtonText}>Send</Text>
              </RNTouchableOpacity>
            )}

            {onDelete && (
              <RNTouchableOpacity
                onPress={() => onDelete(estimate.id, estimate.name)}
                style={styles.deleteButton}
                activeOpacity={0.8}
              >
                <Trash2 size={14} color="#ef4444" />
              </RNTouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Status Dropdown Modal */}
      <Modal
        visible={statusDropdownOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setStatusDropdownOpen(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setStatusDropdownOpen(false)}
        >
          <View style={[styles.dropdownMenu, { backgroundColor: cardColors.cardBg, borderColor: cardColors.border }]}>
            {Object.entries(statusConfig).map(([key, config]) => (
              <TouchableOpacity
                key={key}
                onPress={() => handleStatusSelect(key)}
                style={[
                  styles.dropdownItem,
                  currentStatus === key && { backgroundColor: isDarkMode ? `${config.color}20` : config.bgColor }
                ]}
                activeOpacity={0.7}
              >
                <Text style={[styles.dropdownItemText, { color: config.color }]}>
                  {config.label}
                </Text>
                {currentStatus === key && (
                  <Check size={14} color={config.color} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  estimateNumber: {
    fontSize: 11,
    fontWeight: '500',
  },
  separator: {
    fontSize: 11,
  },
  estimateName: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rejectedBadge: {
    padding: 4,
    borderRadius: 4,
    backgroundColor: '#fee2e2',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  date: {
    fontSize: 12,
  },
  total: {
    fontSize: 16,
    fontWeight: '600',
  },
  expandedContent: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  sentHistory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  sentHistoryText: {
    flex: 1,
  },
  sentTitle: {
    fontSize: 11,
    fontWeight: '600',
  },
  sentDetails: {
    fontSize: 10,
    opacity: 0.8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 13,
    flex: 1,
  },
  detailValue: {
    fontSize: 13,
  },
  materialsList: {
    marginBottom: 10,
  },
  notesBox: {
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  notesText: {
    fontSize: 13,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563eb',
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#3b82f6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  sendButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dropdownMenu: {
    borderWidth: 1,
    borderRadius: 8,
    minWidth: 150,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  dropdownItemText: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default EstimateCard;