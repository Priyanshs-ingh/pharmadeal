import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, spacing, radius } from '../../theme';
import { api } from '../../services/api';

const TYPE_ICONS = {
  order: { name: 'receipt', color: colors.info, bg: '#E8F0FF' },
  deal: { name: 'pricetag', color: colors.accent, bg: colors.accentMuted },
  promo: { name: 'megaphone', color: '#6B4EFF', bg: '#EDE8FF' },
  system: { name: 'settings', color: colors.bark, bg: colors.cream },
  price_alert: { name: 'trending-down', color: colors.success, bg: '#E8F9F0' },
};

export default function NotificationsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.getNotifications();
      setNotifications(res.data || []);
    } catch (e) {
      console.warn('Failed to fetch notifications:', e);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  }, [fetchNotifications]);

  const filtered = filter === 'all'
    ? notifications
    : filter === 'unread'
      ? notifications.filter(n => !n.isRead)
      : notifications.filter(n => n.type === filter);

  const markRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (e) {
      console.warn('Failed to mark notification read:', e);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.ivory} />

      <View style={[styles.header, { paddingTop: insets.top + spacing.base }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          onPress={async () => {
            try {
              await api.markAllNotificationsRead();
              setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            } catch (e) {
              console.warn('Failed to mark all read:', e);
            }
          }}
        >
          <Text style={styles.markAllText}>Read all</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => {
          const typeConfig = TYPE_ICONS[item.type] || TYPE_ICONS.system;
          return (
            <TouchableOpacity
              style={[styles.notifCard, !item.isRead && styles.notifCardUnread]}
              activeOpacity={0.7}
              onPress={() => markRead(item.id)}
            >
              <View style={[styles.notifIcon, { backgroundColor: typeConfig.bg }]}>
                <Ionicons name={typeConfig.name} size={20} color={typeConfig.color} />
              </View>
              <View style={styles.notifContent}>
                <View style={styles.notifTop}>
                  <Text style={[styles.notifTitle, !item.isRead && styles.notifTitleUnread]}>
                    {item.title}
                  </Text>
                  {!item.isRead && <View style={styles.unreadDot} />}
                </View>
                <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
                <Text style={styles.notifTime}>{item.createdAt}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.sand} />
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptyText}>No new notifications</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ivory },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.sand,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headerTitle: { ...type.h3, color: colors.midnight },
  unreadBadge: {
    backgroundColor: colors.accent, width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  unreadText: { ...type.small, color: colors.white, fontWeight: '700', fontSize: 10 },
  markAllText: { ...type.captionMedium, color: colors.primary },
  list: { padding: spacing.xl, gap: spacing.md },
  notifCard: {
    flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.lg,
    padding: spacing.base, borderWidth: 1, borderColor: colors.sand, gap: spacing.md,
  },
  notifCardUnread: { backgroundColor: colors.primaryMuted, borderColor: colors.primary + '20' },
  notifIcon: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  notifContent: { flex: 1 },
  notifTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  notifTitle: { ...type.bodyMedium, color: colors.charcoal, flex: 1 },
  notifTitleUnread: { ...type.bodySemiBold },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  notifBody: { ...type.caption, color: colors.bark, marginTop: 4, lineHeight: 19 },
  notifTime: { ...type.small, color: colors.stone, marginTop: spacing.sm },
  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.md },
  emptyTitle: { ...type.h3, color: colors.charcoal },
  emptyText: { ...type.caption, color: colors.bark },
});
