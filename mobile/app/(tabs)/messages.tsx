import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  Platform,
  Linking,
  Dimensions,
  ScrollView,
  RefreshControl,
} from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
} from 'react-native-reanimated';
import { showToast } from '../../utils/toast';
import {
  useGetAllMessagesQuery,
  useDeleteMessageMutation,
  ContactMessage,
} from '../../redux/api/contactApi';
import { HapticButton } from '../../components/haptic-button';
import { GlassCard } from '../../components/glass-card';
import { ListSkeleton } from '../../components/skeleton-loader';
import { StudioBackground } from '../../components/studio-background';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';

const { height: screenHeight } = Dimensions.get('window');

export default function MessagesTab() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const { data: messages = [], isLoading: isFetching, refetch } =
    useGetAllMessagesQuery();
  const [deleteMessage, { isLoading: isDeleting }] = useDeleteMessageMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
    );
  }, [searchQuery, messages]);

  const handleOpenMessage = (msg: ContactMessage) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedMessage(msg);
  };

  const handleEmailReply = (email: string, subject: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(
      `mailto:${email}?subject=Reply to your message: ${encodeURIComponent(subject)}`
    );
  };

  const handleDelete = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await deleteMessage(id).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedMessage(null);
      showToast.success('Message Deleted', 'Removed from your inbox.');
      refetch();
    } catch (err) {
      console.error('Delete message error:', err);
      showToast.error('Delete Failed', 'Failed to delete the message.');
    }
  };

  const bottomPadding = Math.max(115, insets.bottom + 104);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <StudioBackground />

      {/* Header */}
      <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: theme.primary }]}>INQUIRIES</Text>
          <Text style={[styles.title, { color: theme.text }]}>Inbox</Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}
        >
          <View style={[styles.badgeDot, { backgroundColor: theme.primary }]} />
          <Text style={[styles.badgeText, { color: theme.text }]}>
            {messages?.length || 0} Total
          </Text>
        </View>
      </Animated.View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: theme.card, borderColor: theme.cardBorder },
        ]}
      >
        <Feather name="search" size={17} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search senders or messages..."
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
        <Animated.FlatList
          data={filteredMessages}
          keyExtractor={(item) => item._id}
          itemLayoutAnimation={LinearTransition.springify().damping(18)}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomPadding }]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor={theme.primary}
              colors={[theme.primary]}
              progressBackgroundColor={theme.dark ? '#141518' : '#FFFFFF'}
            />
          }
          renderItem={({ item, index }) => (
            <GlassCard
              enteringDelay={Math.min(index * 55, 300)}
              style={styles.messageCard}
              contentStyle={styles.messageCardContent}
              onPress={() => handleOpenMessage(item)}
            >
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: theme.primaryGlow,
                    borderColor: theme.cardBorder,
                  },
                ]}
              >
                <Text style={[styles.avatarText, { color: theme.primary }]}>
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.msgBody}>
                <Text style={[styles.msgSender, { color: theme.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text
                  style={[styles.msgEmail, { color: theme.textMuted }]}
                  numberOfLines={1}
                >
                  {item.email}
                </Text>
                <Text
                  style={[styles.msgPreview, { color: theme.textSecondary }]}
                  numberOfLines={2}
                >
                  {item.message}
                </Text>

                <View style={[styles.cardActions, { borderTopColor: theme.divider }]}>
                  <Text style={[styles.tapHint, { color: theme.primary }]}>
                    Tap to read &rarr;
                  </Text>
                  <Pressable
                    style={[
                      styles.deleteActionBtn,
                      {
                        backgroundColor: theme.dark
                          ? 'rgba(239, 68, 68, 0.12)'
                          : 'rgba(220, 38, 38, 0.08)',
                        borderColor: theme.dark
                          ? 'rgba(239, 68, 68, 0.25)'
                          : 'rgba(220, 38, 38, 0.18)',
                      },
                    ]}
                    onPress={() => handleDelete(item._id)}
                    disabled={isDeleting}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                  >
                    <Feather name="trash-2" size={12} color={theme.danger} />
                    <Text style={[styles.deleteActionText, { color: theme.danger }]}>
                      Delete
                    </Text>
                  </Pressable>
                </View>
              </View>
            </GlassCard>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="mail" size={44} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No messages in your inbox.
          </Text>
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
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.dark ? '#141518' : '#FAFAFA',
                borderColor: theme.cardBorder,
              },
            ]}
          >
            <View style={styles.dragHandleWrap}>
              <View style={[styles.dragHandle, { backgroundColor: theme.divider }]} />
            </View>

            <View style={[styles.modalNavbar, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Message Details
              </Text>
              <Pressable
                onPress={() => setSelectedMessage(null)}
                style={styles.closeBtn}
              >
                <Feather name="x" size={22} color={theme.text} />
              </Pressable>
            </View>

            {selectedMessage ? (
              <View style={styles.detailContainer}>
                <View style={styles.profileHeader}>
                  <View
                    style={[
                      styles.largeAvatar,
                      {
                        backgroundColor: theme.primaryGlow,
                        borderColor: theme.cardBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.largeAvatarText, { color: theme.primary }]}>
                      {selectedMessage.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.profileMeta}>
                    <Text style={[styles.profileName, { color: theme.text }]}>
                      {selectedMessage.name}
                    </Text>
                    <Text style={[styles.profileEmail, { color: theme.textMuted }]}>
                      {selectedMessage.email}
                    </Text>
                  </View>
                </View>

                <View style={[styles.divider, { backgroundColor: theme.divider }]} />

                <ScrollView
                  style={styles.bodyScrollView}
                  contentContainerStyle={{ paddingBottom: 24 }}
                >
                  <Text
                    style={[styles.messageContentLabel, { color: theme.textMuted }]}
                  >
                    MESSAGE CONTENT
                  </Text>
                  <GlassCard style={styles.messageBodyCard}>
                    <Text style={[styles.messageFullText, { color: theme.text }]}>
                      {selectedMessage.message}
                    </Text>
                  </GlassCard>
                </ScrollView>

                <View
                  style={[
                    styles.drawerActions,
                    { paddingBottom: Math.max(8, insets.bottom) },
                  ]}
                >
                  <HapticButton
                    title="Reply"
                    icon="corner-up-left"
                    onPress={() =>
                      handleEmailReply(selectedMessage.email, 'Portfolio Inquiry')
                    }
                    style={styles.actionButton}
                  />

                  <HapticButton
                    title="Delete"
                    icon="trash-2"
                    variant="danger"
                    onPress={() => handleDelete(selectedMessage._id)}
                    loading={isDeleting}
                    style={styles.actionButton}
                  />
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
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginBottom: 2,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '500',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingHorizontal: 20,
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
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    marginTop: 2,
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 17,
    fontWeight: '800',
  },
  msgBody: {
    flex: 1,
  },
  msgSender: {
    fontSize: 15.5,
    fontWeight: '800',
    marginBottom: 2,
  },
  msgEmail: {
    fontSize: 12,
    marginBottom: 6,
  },
  msgPreview: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 10,
  },
  tapHint: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  deleteActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
  },
  deleteActionText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: screenHeight * 0.76,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dragHandleWrap: {
    alignItems: 'center',
    paddingTop: 10,
  },
  dragHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
  },
  modalNavbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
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
    padding: 22,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  largeAvatar: {
    width: 58,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  largeAvatarText: {
    fontSize: 22,
    fontWeight: '800',
  },
  profileMeta: {
    flex: 1,
  },
  profileName: {
    fontSize: 19,
    fontWeight: '800',
  },
  profileEmail: {
    fontSize: 13.5,
    marginTop: 3,
  },
  divider: {
    height: 1,
    marginBottom: 18,
  },
  bodyScrollView: {
    flex: 1,
  },
  messageContentLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  messageBodyCard: {
    padding: 18,
  },
  messageFullText: {
    fontSize: 15,
    lineHeight: 23,
  },
  drawerActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
    paddingBottom: Platform.OS === 'ios' ? 12 : 0,
  },
  actionButton: {
    flex: 1,
  },
});
