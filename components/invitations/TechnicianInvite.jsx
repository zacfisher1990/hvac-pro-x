// components/invitations/TechnicianInvite.jsx
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet 
} from 'react-native';
import { Mail, X, Users } from 'lucide-react-native';

const TechnicianInvite = ({
  invitedTechnicians = [],
  onAddTechnician,
  onRemoveTechnician,
  isDarkMode,
  colors,
  disabled = false
}) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const MAX_TEAM_MEMBERS = 30;

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleAddClick = () => {
    setError('');

    // Validate email
    if (!email.trim()) {
      setError('Please enter an email address');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Check if already invited
    const alreadyInvited = invitedTechnicians.some(
      inv => inv.email.toLowerCase() === email.toLowerCase()
    );

    if (alreadyInvited) {
      setError('This technician has already been invited');
      return;
    }

    // Check limit
    if (invitedTechnicians.length >= MAX_TEAM_MEMBERS) {
      setError(`Maximum of ${MAX_TEAM_MEMBERS} team members reached`);
      return;
    }

    // Add the technician
    if (onAddTechnician) {
      onAddTechnician(email.trim());
      setEmail('');
    }
  };

  const handleRemoveClick = (emailToRemove) => {
    if (onRemoveTechnician) {
      onRemoveTechnician(emailToRemove);
    }
  };

  // Determine counter color based on how full it is
  const getCounterColor = () => {
    const count = invitedTechnicians.length;
    if (count >= MAX_TEAM_MEMBERS) return '#ef4444';
    if (count >= 25) return '#f59e0b';
    return colors.subtext;
  };

  const getCounterBgColor = () => {
    const count = invitedTechnicians.length;
    if (count >= MAX_TEAM_MEMBERS) return '#fee2e2';
    if (count >= 25) return '#fef3c7';
    return colors.bg;
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'accepted': return '✓ Accepted';
      case 'rejected': return '✗ Declined';
      case 'pending': return '⏳ Pending';
      default: return '⏳ Pending';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return '#10b981';
      case 'rejected': return '#ef4444';
      case 'pending': return '#f59e0b';
      default: return '#f59e0b';
    }
  };

  const isDisabled = disabled || invitedTechnicians.length >= MAX_TEAM_MEMBERS;

  return (
    <View style={styles.container}>
      {/* Header with counter */}
      <View style={styles.header}>
        <View style={styles.labelContainer}>
          <Users size={16} color={colors.text} />
          <Text style={[styles.label, { color: colors.text }]}>Team Members</Text>
        </View>
        
        <View style={[styles.counter, { backgroundColor: getCounterBgColor() }]}>
          <Text style={[styles.counterText, { color: getCounterColor() }]}>
            {invitedTechnicians.length}/{MAX_TEAM_MEMBERS}
          </Text>
        </View>
      </View>

      {/* Input field */}
      <View style={styles.inputRow}>
        <View style={[
          styles.inputContainer, 
          { 
            backgroundColor: colors.inputBg,
            borderColor: error ? '#ef4444' : colors.border,
            opacity: isDisabled ? 0.5 : 1
          }
        ]}>
          <Mail size={16} color={colors.subtext} style={styles.inputIcon} />
          <TextInput
            placeholder="Enter technician's email"
            placeholderTextColor={colors.subtext}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setError('');
            }}
            editable={!isDisabled}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, { color: colors.text }]}
          />
        </View>
        
        <TouchableOpacity
          onPress={handleAddClick}
          disabled={isDisabled}
          style={[
            styles.inviteButton,
            { 
              backgroundColor: isDisabled ? colors.border : '#3b82f6',
              opacity: isDisabled ? 0.5 : 1
            }
          ]}
          activeOpacity={0.7}
        >
          <Text style={styles.inviteButtonText}>Invite</Text>
        </TouchableOpacity>
      </View>

      {/* Error message */}
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* Helper text */}
      <Text style={[styles.helperText, { color: colors.subtext }]}>
        Invited technicians can clock in/out and view job details, but won't have access to costs, estimates, or invoices.
      </Text>

      {/* List of invited technicians */}
      {invitedTechnicians.length > 0 && (
        <View style={[styles.listContainer, { borderColor: colors.border }]}>
          {invitedTechnicians.map((invitation, index) => (
            <View
              key={invitation.email || index}
              style={[
                styles.listItem,
                { 
                  backgroundColor: colors.cardBg,
                  borderBottomWidth: index < invitedTechnicians.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border
                }
              ]}
            >
              <View style={styles.listItemInfo}>
                <Text style={[styles.emailText, { color: colors.text }]}>
                  {invitation.email}
                </Text>
                <Text style={[styles.statusText, { color: getStatusColor(invitation.status) }]}>
                  {getStatusText(invitation.status)}
                </Text>
              </View>
              
              {/* Only show remove button for pending invitations */}
              {invitation.status === 'pending' && !disabled && (
                <TouchableOpacity
                  onPress={() => handleRemoveClick(invitation.email)}
                  style={[styles.removeButton, { borderColor: colors.border }]}
                  activeOpacity={0.7}
                >
                  <X size={14} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  counter: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
  },
  inviteButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
  },
  inviteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    padding: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 6,
    marginBottom: 8,
  },
  errorText: {
    color: '#991b1b',
    fontSize: 12,
  },
  helperText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  listContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  listItem: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listItemInfo: {
    flex: 1,
  },
  emailText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  removeButton: {
    padding: 6,
    borderWidth: 1,
    borderRadius: 6,
  },
});

export default TechnicianInvite;