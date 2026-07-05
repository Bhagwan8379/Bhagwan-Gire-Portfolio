import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Modal,
  Pressable,
  TextInput,
  Platform,
  Linking,
  Dimensions,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { showToast } from '../../utils/toast';
import {
  useGetAllMessagesQuery,
  useDeleteMessageMutation,
  ContactMessage,
} from '../../redux/api/contactApi';
import { HapticButton } from '../../components/haptic-button';
import { GlassCard } from '../../components/glass-card';
import { ListSkeleton } from '../../components/skeleton-loader';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';

const { height: screenHeight } = Dimensions.get('window');

export default function MessagesTab() {
  // Queries & Mutations
  const { data: messages = [], isLoading: isFetching, refetch } = useGetAllMessagesQuery();
  const [deleteMessage, { isLoading: isDeleting }] = useDeleteMessageMutation();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredMessages, setFilteredMessages] = useState<ContactMessage[]>([]);

  // Detailed Modal
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  // Filter messages based on search
  useEffect(() => {
    if (!messages) return;
    const filtered = messages.filter(
      (m) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.message.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredMessages(filtered);
  }, [searchQuery, messages]);

  const handleOpenMessage = (msg: ContactMessage) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedMessage(msg);
  };

  const handleEmailReply = (email: string, subject: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`mailto:${email}?subject=Reply to your message: ${encodeURIComponent(subject)}`);
  };

  const handleDelete = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await deleteMessage(id).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedMessage(null);
      showToast.success('Message Deleted', 'The message was removed from your inbox.');
      refetch();
    } catch (err) {
      console.error('Delete message error:', err);
      showToast.error('Delete Failed', 'Failed to delete the message. Please try again.');
    }
  };

  const theme = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Inbox</Text>
        <Text style={[styles.badge, { color: theme.primary, backgroundColor: theme.primaryGlow, borderColor: theme.cardBorder, borderWidth: 1.5 }]}>
          {messages?.length || 0} Total
        </Text>
      </View>

      {/* Search Input */}
      <View style={[styles.searchContainer, { backgroundColor: theme.dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)', borderColor: theme.cardBorder }]}>
        <Feather name="search" size={18} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search inbox..."
          placeholderTextColor={theme.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          keyboardAppearance={theme.dark ? 'dark' : 'light'}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery('')}>
            <Feather name="x" size={16} color={theme.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Messages List */}
      {isFetching ? (
        <View style={styles.loadingContainer}>
          <ListSkeleton />
        </View>
      ) : filteredMessages.length > 0 ? (
        <FlatList
          data={filteredMessages}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor={theme.primary}
              colors={[theme.primary]}
              progressBackgroundColor={theme.dark ? '#111115' : '#FFFFFF'}
            />
          }
          renderItem={({ item }) => (
            <GlassCard
              style={[styles.messageCard, { shadowColor: theme.shadow }]}
              contentStyle={styles.messageCardContent}
              onPress={() => handleOpenMessage(item)}
            >
              {/* Left: Avatar Symbol */}
              <View style={[styles.avatar, { backgroundColor: theme.primaryGlow, borderColor: theme.cardBorder }]}>
                <Text style={[styles.avatarText, { color: theme.primary }]}>
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              {/* Right: All content in sequence */}
              <View style={styles.msgBody}>
                {/* Row 1: Sender Name */}
                <Text style={[styles.msgSender, { color: theme.text }]} numberOfLines={1}>{item.name}</Text>
                {/* Row 2: Email */}
                <Text style={[styles.msgEmail, { color: theme.textMuted }]} numberOfLines={1}>{item.email}</Text>
                {/* Row 3: Message Preview */}
                <Text style={[styles.msgPreview, { color: theme.text }]} numberOfLines={2}>
                  {item.message}
                </Text>
                {/* Row 4: Delete Button (like education/projects) */}
                <View style={[styles.cardActions, { borderTopColor: theme.divider }]}>
                  <Pressable
                    style={[
                      styles.deleteActionBtn,
                      {
                        backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.08)' : 'rgba(220, 38, 38, 0.06)',
                        borderColor: theme.dark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(220, 38, 38, 0.15)',
                      }
                    ]}
                    onPress={() => handleDelete(item._id)}
                    disabled={isDeleting}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                  >
                    <Feather name="trash-2" size={13} color={theme.danger} style={{ marginRight: 5 }} />
                    <Text style={[styles.deleteActionText, { color: theme.danger }]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            </GlassCard>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="mail" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>No messages in your inbox.</Text>
        </View>
      )}

      {/* Details Slide-Up Drawer */}
      <Modal
        visible={selectedMessage !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedMessage(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.dark ? '#0F0F12' : '#FFFFFF', borderColor: theme.cardBorder }]}>
            <View style={[styles.modalNavbar, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Message Details</Text>
              <Pressable onPress={() => setSelectedMessage(null)} style={styles.closeBtn}>
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>

            {selectedMessage ? (
              <View style={styles.detailContainer}>
                {/* Header Profile */}
                <View style={styles.profileHeader}>
                  <View style={[styles.largeAvatar, { backgroundColor: theme.primaryGlow, borderColor: theme.cardBorder }]}>
                    <Text style={[styles.largeAvatarText, { color: theme.primary }]}>
                      {selectedMessage.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.profileMeta}>
                    <Text style={[styles.profileName, { color: theme.text }]}>{selectedMessage.name}</Text>
                    <Text style={[styles.profileEmail, { color: theme.textMuted }]}>{selectedMessage.email}</Text>
                  </View>
                </View>

                {/* Text Body Card */}
                <View style={[styles.divider, { backgroundColor: theme.divider }]} />
                <ScrollView style={styles.bodyScrollView} contentContainerStyle={{ paddingBottom: 24 }}>
                  <Text style={[styles.messageContentLabel, { color: theme.textMuted }]}>MESSAGE CONTENT</Text>
                  <GlassCard style={styles.messageBodyCard}>
                    <Text style={[styles.messageFullText, { color: theme.text }]}>{selectedMessage.message}</Text>
                  </GlassCard>
                </ScrollView>

                {/* Bottom Drawer Actions */}
                <View style={styles.drawerActions}>
                  <HapticButton
                    title=""
                    onPress={() => handleEmailReply(selectedMessage.email, 'Portfolio Inquiry')}
                    style={styles.actionButton}
                  >
                    <Feather name="corner-up-left" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Reply</Text>
                  </HapticButton>
                  
                  <HapticButton
                    title=""
                    variant="danger"
                    onPress={() => handleDelete(selectedMessage._id)}
                    loading={isDeleting}
                    style={styles.actionButton}
                  >
                    <Feather name="trash-2" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Delete</Text>
                  </HapticButton>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: 'hidden',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 16,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: 8,
    borderWidth: 1.5,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 120 : 80,
  },
  messageCard: {
    marginBottom: 14,
  },
  messageCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    marginTop: 2,
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
  },
  msgBody: {
    flex: 1,
  },
  msgSender: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 3,
  },
  msgEmail: {
    fontSize: 12.5,
    fontWeight: '400',
    marginBottom: 6,
  },
  msgPreview: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1.5,
    marginTop: 12,
    paddingTop: 10,
  },
  deleteActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  deleteActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: screenHeight * 0.75,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  modalNavbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1.5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  detailContainer: {
    flex: 1,
    padding: 24,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  largeAvatar: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
  },
  largeAvatarText: {
    fontSize: 22,
    fontWeight: '700',
  },
  profileMeta: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
  },
  profileEmail: {
    fontSize: 14,
    fontWeight: '400',
    marginTop: 4,
  },
  divider: {
    height: 1.5,
    marginBottom: 20,
  },
  bodyScrollView: {
    flex: 1,
  },
  messageContentLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  messageBodyCard: {
    padding: 20,
    borderRadius: 8,
  },
  messageFullText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  drawerActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 16 : 0,
  },
  actionButton: {
    flex: 1,
  },
});
