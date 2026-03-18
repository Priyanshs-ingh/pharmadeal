import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { useAuth } from '../../context/AuthContext';

const DOCUMENTS = [
  {
    id: 'drug_license',
    title: 'Drug License',
    icon: 'document-text',
    status: 'approved',
    verified_on: 'Jan 15, 2025',
    description: 'Required for all pharmacy operations',
  },
  {
    id: 'gst',
    title: 'GST Certificate',
    icon: 'receipt',
    status: 'pending',
    submitted_on: 'Mar 10, 2025',
    description: 'GST registration certificate',
  },
  {
    id: 'pan',
    title: 'PAN Card',
    icon: 'card',
    status: 'not_uploaded',
    description: 'Permanent Account Number card',
  },
  {
    id: 'aadhaar',
    title: 'Aadhaar Card',
    icon: 'person-circle',
    status: 'approved',
    verified_on: 'Jan 15, 2025',
    description: 'Government-issued ID proof',
  },
];

const STATUS_CONFIG = {
  approved: {
    color: colors.success,
    bg: '#E8F9F0',
    icon: 'shield-checkmark',
    label: 'Verified',
  },
  pending: {
    color: colors.warning,
    bg: '#FFF4E5',
    icon: 'time',
    label: 'Under Review',
  },
  rejected: {
    color: colors.error,
    bg: '#FFF0ED',
    icon: 'close-circle',
    label: 'Rejected',
  },
  not_uploaded: {
    color: colors.stone,
    bg: colors.cream,
    icon: 'cloud-upload-outline',
    label: 'Not Uploaded',
  },
};

function DocumentCard({ doc }) {
  const statusCfg = STATUS_CONFIG[doc.status];

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.docIcon, { backgroundColor: statusCfg.bg }]}>
          <Ionicons name={doc.icon} size={22} color={statusCfg.color} />
        </View>
        <View style={styles.docInfo}>
          <Text style={styles.docTitle}>{doc.title}</Text>
          <Text style={styles.docDesc}>{doc.description}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
          <Ionicons name={statusCfg.icon} size={12} color={statusCfg.color} />
          <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
        </View>
      </View>

      {/* Status detail */}
      {doc.status === 'approved' && (
        <View style={styles.approvedRow}>
          <Ionicons name="checkmark-circle" size={14} color={colors.success} />
          <Text style={styles.approvedText}>Verified on {doc.verified_on}</Text>
        </View>
      )}

      {doc.status === 'pending' && (
        <View style={styles.pendingRow}>
          <View style={styles.pendingDot} />
          <Text style={styles.pendingText}>Submitted {doc.submitted_on} · Under review (2–3 business days)</Text>
        </View>
      )}

      {doc.status === 'rejected' && (
        <View style={styles.rejectedSection}>
          <View style={styles.rejectedReason}>
            <Ionicons name="information-circle" size={14} color={colors.error} />
            <Text style={styles.rejectedText}>Document was unclear or unreadable. Please re-upload a clear copy.</Text>
          </View>
          <TouchableOpacity
            style={styles.reuploadBtn}
            onPress={() => Alert.alert('Re-upload', 'Document upload coming soon')}
          >
            <Ionicons name="cloud-upload-outline" size={14} color={colors.white} />
            <Text style={styles.reuploadText}>Re-upload Document</Text>
          </TouchableOpacity>
        </View>
      )}

      {doc.status === 'not_uploaded' && (
        <TouchableOpacity
          style={styles.uploadBtn}
          onPress={() => Alert.alert('Upload', `Upload ${doc.title} coming soon`)}
          activeOpacity={0.7}
        >
          <Ionicons name="cloud-upload-outline" size={16} color={colors.primary} />
          <Text style={styles.uploadText}>Upload {doc.title}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function DocumentsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const approved = DOCUMENTS.filter(d => d.status === 'approved').length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Documents</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Verification status banner */}
        <View style={[
          styles.verifyBanner,
          user?.verification_status === 'approved' && styles.verifyBannerApproved,
        ]}>
          <View style={[
            styles.verifyIconWrap,
            { backgroundColor: user?.verification_status === 'approved' ? colors.success + '20' : colors.warning + '20' },
          ]}>
            <Ionicons
              name={user?.verification_status === 'approved' ? 'shield-checkmark' : 'shield-half'}
              size={24}
              color={user?.verification_status === 'approved' ? colors.success : colors.warning}
            />
          </View>
          <View style={styles.verifyTextWrap}>
            <Text style={styles.verifyTitle}>
              {user?.verification_status === 'approved' ? 'Account Fully Verified' : 'Verification In Progress'}
            </Text>
            <Text style={styles.verifySubtitle}>
              {approved}/{DOCUMENTS.length} documents verified
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${(approved / DOCUMENTS.length) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{approved} of {DOCUMENTS.length} complete</Text>
        </View>

        {/* Documents */}
        <View style={styles.docsList}>
          {DOCUMENTS.map(doc => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </View>

        {/* Info note */}
        <View style={styles.infoNote}>
          <Ionicons name="information-circle-outline" size={16} color={colors.info} />
          <Text style={styles.infoText}>
            Documents are reviewed within 2–3 business days. You'll receive a notification once reviewed.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ivory },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.sand,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...type.h3, color: colors.midnight },

  scroll: { padding: spacing.xl, gap: spacing.base, paddingBottom: spacing['5xl'] },

  verifyBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: '#FFF8F0', borderRadius: radius.xl,
    padding: spacing.base, borderWidth: 1, borderColor: colors.warning + '30',
  },
  verifyBannerApproved: {
    backgroundColor: '#F0FBF5', borderColor: colors.success + '30',
  },
  verifyIconWrap: {
    width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
  },
  verifyTextWrap: { flex: 1 },
  verifyTitle: { ...type.bodySemiBold, color: colors.charcoal },
  verifySubtitle: { ...type.caption, color: colors.bark, marginTop: 2 },

  progressSection: { gap: spacing.sm },
  progressBarTrack: {
    height: 8, backgroundColor: colors.sand, borderRadius: radius.full, overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%', backgroundColor: colors.success, borderRadius: radius.full,
  },
  progressText: { ...type.caption, color: colors.bark },

  docsList: { gap: spacing.md },

  card: {
    backgroundColor: colors.white, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.sand, padding: spacing.base, gap: spacing.md,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  docIcon: {
    width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
  },
  docInfo: { flex: 1 },
  docTitle: { ...type.bodySemiBold, color: colors.charcoal },
  docDesc: { ...type.caption, color: colors.bark, marginTop: 1 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.md,
  },
  statusText: { ...type.small, fontFamily: 'DM_Sans-SemiBold' },

  approvedRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    backgroundColor: '#F0FBF5', padding: spacing.sm, borderRadius: radius.md,
  },
  approvedText: { ...type.caption, color: colors.success },

  pendingRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: '#FFF9F0', padding: spacing.sm, borderRadius: radius.md,
  },
  pendingDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: colors.warning,
  },
  pendingText: { ...type.caption, color: colors.warning, flex: 1 },

  rejectedSection: { gap: spacing.md },
  rejectedReason: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm,
    backgroundColor: '#FFF0ED', padding: spacing.md, borderRadius: radius.md,
  },
  rejectedText: { ...type.caption, color: colors.error, flex: 1 },
  reuploadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, backgroundColor: colors.error, borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  reuploadText: { ...type.captionMedium, color: colors.white },

  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, borderWidth: 1.5, borderColor: colors.primary,
    borderRadius: radius.md, paddingVertical: spacing.md, borderStyle: 'dashed',
  },
  uploadText: { ...type.captionMedium, color: colors.primary },

  infoNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm,
    backgroundColor: '#E8F3FF', padding: spacing.base, borderRadius: radius.lg,
  },
  infoText: { ...type.caption, color: colors.info, flex: 1 },
});
