import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, RefreshControl, Platform, Pressable, ActivityIndicator, Dimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { useGetAllProjectsQuery } from '../../redux/api/projectsApi';
import { useGetAllEducationQuery } from '../../redux/api/educationApi';
import { useGetAllMessagesQuery } from '../../redux/api/contactApi';
import { useAdminLogoutMutation } from '../../redux/api/authApi';
import { setAdmin, toggleTheme } from '../../redux/slices/authSlice';
import { GlassCard } from '../../components/glass-card';
import { HapticButton } from '../../components/haptic-button';
import { SkeletonLoader } from '../../components/skeleton-loader';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, Easing } from 'react-native-reanimated';

const TAB_HEIGHT = Platform.OS === 'ios' ? 88 : 68;

export default function Dashboard() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useAppTheme();
  const { admin } = useSelector((state: RootState) => state.auth);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Side Drawer state & animations
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const drawerWidth = Dimensions.get('window').width * 0.78;
  const translateX = useSharedValue(-drawerWidth);
  const overlayOpacity = useSharedValue(0);

  const openDrawer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsDrawerOpen(true);
    translateX.value = withTiming(0, { 
      duration: 250, 
      easing: Easing.out(Easing.quad) 
    });
    overlayOpacity.value = withTiming(1, { duration: 250 });
  };

  const closeDrawer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    translateX.value = withTiming(-drawerWidth, { 
      duration: 200, 
      easing: Easing.in(Easing.quad) 
    });
    overlayOpacity.value = withTiming(0, { duration: 200 });
    setIsDrawerOpen(false);
  };

  const drawerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  // Queries
  const { data: projects, isLoading: projectsLoading, refetch: refetchProjects } = useGetAllProjectsQuery();
  const { data: education, isLoading: educationLoading, refetch: refetchEducation } = useGetAllEducationQuery();
  const { data: messages, isLoading: messagesLoading, refetch: refetchMessages } = useGetAllMessagesQuery();

  const [logoutAdmin, { isLoading: isLoggingOut }] = useAdminLogoutMutation();

  const isRefreshing = projectsLoading || educationLoading || messagesLoading;

  const handleRefresh = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    refetchProjects();
    refetchEducation();
    refetchMessages();
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin().unwrap();
      dispatch(setAdmin(null));
      router.replace('/login');
    } catch (e) {
      console.error('Logout error:', e);
      // Fallback in case of network issue
      dispatch(setAdmin(null));
      router.replace('/login');
    }
  };

  const formatMessageTime = (createdAtStr?: string) => {
    if (!createdAtStr) return '12:45 PM'; // Default fallback matching mockup
    try {
      const date = new Date(createdAtStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '12:45 PM';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
              progressBackgroundColor={theme.dark ? '#111115' : '#FFFFFF'}
            />
          }
        >
          {/* Top Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: theme.primary }]}>{getGreeting()},</Text>
              <Text style={[styles.adminName, { color: theme.text }]}>{admin?.name || 'Bhagwan Gire'}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <PressableIcon
                icon="menu"
                onPress={openDrawer}
                theme={theme}
              />
              <PressableIcon
                icon="log-out"
                onPress={handleLogout}
                loading={isLoggingOut}
                theme={theme}
              />
            </View>
          </View>

        {/* Analytics Counters */}
        <View style={styles.analyticsSection}>
          {/* Left Tall Card: Active Projects */}
          <GlassCard 
            style={[styles.tallCard, { shadowColor: theme.shadow }]} 
            onPress={() => router.push('/projects')}
          >
            <View style={[styles.tallCardIconBg, { backgroundColor: theme.primaryGlow }]}>
              <Feather name="grid" size={20} color={theme.primary} />
            </View>
            <View>
              {projectsLoading ? (
                <ActivityIndicator size="small" color={theme.primary} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
              ) : (
                <Text style={[styles.tallCardCount, { color: theme.text }]}>
                  {String(projects?.length || 0).padStart(2, '0')}
                </Text>
              )}
              <Text style={[styles.tallCardLabel, { color: theme.textMuted }]}>ACTIVE PROJECTS</Text>
            </View>
          </GlassCard>

          {/* Right Stack: Education and Messages */}
          <View style={styles.rightColumn}>
            {/* Education Card */}
            <GlassCard 
              style={[styles.horizontalCard, { shadowColor: theme.shadow }]} 
              contentStyle={styles.horizontalCardContentStyle}
              onPress={() => router.push('/education')}
            >
              <View style={[styles.horizontalCardIconBg, { backgroundColor: theme.dark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.05)' }]}>
                <Feather name="book-open" size={18} color={theme.secondary} />
              </View>
              <View style={styles.horizontalCardContent}>
                {educationLoading ? (
                  <ActivityIndicator size="small" color={theme.secondary} style={{ alignSelf: 'flex-start' }} />
                ) : (
                  <Text style={[styles.horizontalCardCount, { color: theme.text }]}>
                    {String(education?.length || 0).padStart(2, '0')}
                  </Text>
                )}
              </View>
            </GlassCard>

            {/* Messages Card */}
            <GlassCard 
              style={[styles.horizontalCard, { shadowColor: theme.shadow }]} 
              contentStyle={styles.horizontalCardContentStyle}
              onPress={() => router.push('/messages')}
            >
              <View style={[styles.horizontalCardIconBg, { backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.05)' }]}>
                <Feather name="mail" size={18} color={theme.danger} />
              </View>
              <View style={styles.horizontalCardContent}>
                {messagesLoading ? (
                  <ActivityIndicator size="small" color={theme.danger} style={{ alignSelf: 'flex-start' }} />
                ) : (
                  <Text style={[styles.horizontalCardCount, { color: theme.text }]}>
                    {String(messages?.length || 0).padStart(2, '0')}
                  </Text>
                )}
              </View>
            </GlassCard>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionHeader, { color: theme.text }]}>Quick Actions</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.actionScroll}
          contentContainerStyle={styles.actionScrollView}
        >
          <ActionButton
            icon="plus-circle"
            label="Project"
            onPress={() => router.push('/projects?openAdd=true')}
            theme={theme}
          />
          <ActionButton
            icon="book-open"
            label="Education"
            onPress={() => router.push('/education?openAdd=true')}
            theme={theme}
          />
          <ActionButton
            icon="mail"
            label="Inbox"
            onPress={() => router.push('/messages')}
            theme={theme}
          />
        </ScrollView>

        {/* Recent Message Activities */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionHeader, { color: theme.text, marginBottom: 0 }]}>Recent Messages</Text>
          <Pressable onPress={() => router.push('/messages')}>
            <Text style={[styles.viewAllText, { color: theme.primary }]}>VIEW ALL</Text>
          </Pressable>
        </View>

        {messagesLoading ? (
          <View style={styles.feedLoading}>
            <SkeletonLoader height={70} borderRadius={16} style={{ marginBottom: 12 }} />
            <SkeletonLoader height={70} borderRadius={16} />
          </View>
        ) : messages && messages.length > 0 ? (
          <View style={styles.scrollFeedContainer}>
            <ScrollView 
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={true}
              style={styles.verticalMessageScroll}
              contentContainerStyle={styles.messageFeed}
            >
              {messages.slice(0, 10).map((item) => (
                <GlassCard 
                  key={item._id} 
                  style={[styles.messageItem, { shadowColor: theme.shadow }]}
                  contentStyle={styles.messageItemContent}
                >
                  {/* Left Side: Avatar */}
                  <View style={[
                    styles.avatar, 
                    { 
                      backgroundColor: theme.dark ? 'rgba(139, 92, 246, 0.08)' : '#FFFFFF', 
                      borderColor: theme.cardBorder,
                      borderWidth: theme.dark ? 1.5 : 1
                    }
                  ]}>
                    <Text style={[styles.avatarText, { color: theme.primary }]}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  {/* Right Side: Content Column */}
                  <View style={styles.msgBody}>
                    {/* Row 1: Sender Name & Time */}
                    <View style={styles.msgHeader}>
                      <Text style={[styles.msgSender, { color: theme.text }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={[styles.msgTime, { color: theme.textMuted }]}>
                        {formatMessageTime(item.createdAt)}
                      </Text>
                    </View>

                    {/* Row 2: Sender Email */}
                    <Text style={[styles.msgEmail, { color: theme.textMuted }]} numberOfLines={1}>
                      {item.email}
                    </Text>

                    {/* Row 3: Message Text */}
                    <Text style={[styles.msgText, { color: theme.text }]} numberOfLines={2}>
                      {item.message}
                    </Text>
                  </View>
                </GlassCard>
              ))}
            </ScrollView>
          </View>
        ) : (
          <GlassCard style={styles.emptyCard}>
            <Feather name="check-circle" size={32} color={theme.textMuted} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>All clean! No messages pending.</Text>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>

      {/* Side Menu Drawer Component */}
      <View 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: TAB_HEIGHT,
          zIndex: 100,
        }} 
        pointerEvents={isDrawerOpen ? 'auto' : 'none'}
      >
        {/* Semi-transparent Dimmed Overlay */}
        <Animated.View style={[styles.drawerOverlay, overlayAnimatedStyle]}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={closeDrawer} />
        </Animated.View>

        {/* Sliding Drawer Body Container */}
        <Animated.View style={[
          styles.drawerContainer, 
          { backgroundColor: theme.dark ? '#0A0915' : '#FFFFFF', borderColor: theme.cardBorder },
          drawerAnimatedStyle
        ]}>
          {/* Drawer Header with Admin Bio */}
          <View style={[styles.drawerHeader, { borderBottomColor: theme.divider }]}>
            <View style={[styles.drawerAvatar, { backgroundColor: theme.primary }]}>
              <Text style={styles.drawerAvatarText}>
                {admin?.name ? admin.name.substring(0, 2).toUpperCase() : 'BG'}
              </Text>
            </View>
            <Text style={[styles.drawerName, { color: theme.text }]} numberOfLines={1}>
              {admin?.name || 'Bhagwan Gire'}
            </Text>
            <Text style={[styles.drawerEmail, { color: theme.textMuted }]} numberOfLines={1}>
              {admin?.email || 'bhagwan@portfolio.com'}
            </Text>
          </View>

          {/* Drawer Body Options Scroll */}
          <ScrollView style={styles.drawerContent} contentContainerStyle={{ paddingVertical: 16 }}>
            {/* Quick Actions Shortcuts Title */}
            <Text style={[styles.drawerSectionTitle, { color: theme.textMuted }]}>Shortcuts</Text>
            
            <Pressable 
              style={({ pressed }) => [styles.drawerItem, pressed && styles.drawerItemPressed]}
              onPress={() => { closeDrawer(); router.push('/projects'); }}
            >
              <Feather name="folder" size={18} color={theme.primary} style={{ marginRight: 16 }} />
              <Text style={[styles.drawerItemText, { color: theme.text }]}>Manage Projects</Text>
            </Pressable>

            <Pressable 
              style={({ pressed }) => [styles.drawerItem, pressed && styles.drawerItemPressed]}
              onPress={() => { closeDrawer(); router.push('/education'); }}
            >
              <Feather name="book" size={18} color={theme.secondary} style={{ marginRight: 16 }} />
              <Text style={[styles.drawerItemText, { color: theme.text }]}>Manage Education</Text>
            </Pressable>

            <Pressable 
              style={({ pressed }) => [styles.drawerItem, pressed && styles.drawerItemPressed]}
              onPress={() => { closeDrawer(); router.push('/messages'); }}
            >
              <Feather name="mail" size={18} color={theme.danger} style={{ marginRight: 16 }} />
              <Text style={[styles.drawerItemText, { color: theme.text }]}>Manage Inbox</Text>
            </Pressable>

            <View style={[styles.drawerDivider, { backgroundColor: theme.divider }]} />

            {/* Quick Settings Section */}
            <Text style={[styles.drawerSectionTitle, { color: theme.textMuted }]}>Preferences</Text>

            {/* Dark Mode Switch Row */}
            <Pressable 
              style={[styles.drawerItem, { justifyContent: 'space-between' }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                dispatch(toggleTheme());
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name={theme.dark ? 'moon' : 'sun'} size={18} color={theme.primary} style={{ marginRight: 16 }} />
                <Text style={[styles.drawerItemText, { color: theme.text }]}>Dark Mode</Text>
              </View>
              <View 
                style={[
                  styles.drawerToggle, 
                  { 
                    backgroundColor: theme.dark ? theme.primary : '#E5E7EB',
                    borderColor: theme.dark ? theme.primary : '#D1D5DB' 
                  }
                ]}
              >
                <View 
                  style={[
                    styles.drawerToggleKnob, 
                    { 
                      backgroundColor: '#FFFFFF',
                      alignSelf: theme.dark ? 'flex-end' : 'flex-start' 
                    }
                  ]} 
                />
              </View>
            </Pressable>
          </ScrollView>

          {/* Drawer Footer with Logout Button */}
          <View style={[styles.drawerFooter, { borderTopColor: theme.divider }]}>
            <Pressable 
              style={({ pressed }) => [
                styles.drawerLogoutBtn, 
                { backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.08)' : '#FEE2E2', borderColor: theme.dark ? 'rgba(239, 68, 68, 0.16)' : 'rgba(220, 38, 38, 0.12)' },
                pressed && styles.drawerItemPressed
              ]}
              onPress={() => {
                closeDrawer();
                handleLogout();
              }}
            >
              <Feather name="log-out" size={16} color={theme.danger} style={{ marginRight: 12 }} />
              <Text style={[styles.drawerLogoutText, { color: theme.danger }]}>Log Out</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

// Subcomponents helper
function PressableIcon({ icon, onPress, loading, theme }: { icon: any; onPress: () => void; loading?: boolean; theme: any }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={[
        styles.iconButton,
        {
          backgroundColor: theme.dark ? 'rgba(18, 15, 38, 0.65)' : '#FFFFFF',
          borderColor: theme.cardBorder,
          shadowColor: theme.shadow,
        }
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={theme.primary} />
      ) : (
        <Feather name={icon} size={20} color={theme.dark ? theme.text : '#555555'} />
      )}
    </Pressable>
  );
}

function ActionButton({ icon, label, onPress, theme }: { icon: any; label: string; onPress: () => void; theme: any }) {
  const isProject = label === 'Project';
  
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.actionBtn,
        {
          backgroundColor: theme.dark ? 'rgba(18, 15, 38, 0.65)' : '#FFFFFF',
          borderColor: theme.cardBorder,
          shadowColor: theme.shadow,
        }
      ]}
    >
      {isProject ? (
        <View style={[styles.projectIconCircle, { backgroundColor: theme.primary }]}>
          <Feather name="plus" size={12} color="#FFFFFF" />
        </View>
      ) : (
        <Feather 
          name={icon} 
          size={16} 
          color={theme.dark ? theme.textMuted : '#777777'} 
          style={{ marginRight: 10 }} 
        />
      )}
      <Text style={[styles.actionBtnText, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 120 : 80,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  greeting: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  adminName: {
    fontSize: 26,
    fontWeight: '800',
    marginTop: 4,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  analyticsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 16,
  },
  tallCard: {
    flex: 1.05,
    padding: 14,
    borderRadius: 8,
    justifyContent: 'space-between',
    minHeight: 110,
  },
  tallCardIconBg: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  tallCardCount: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 6,
  },
  tallCardLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  rightColumn: {
    flex: 1,
    gap: 10,
    justifyContent: 'space-between',
  },
  horizontalCard: {
    flex: 1,
  },
  horizontalCardContentStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  horizontalCardIconBg: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  horizontalCardContent: {
    flex: 1,
  },
  horizontalCardCount: {
    fontSize: 18,
    fontWeight: '800',
  },
  horizontalCardLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 1,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    marginTop: 8,
  },
  actionScroll: {
    marginBottom: 32,
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  actionScrollView: {
    gap: 12,
    paddingRight: 48,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    width: 140,
    borderRadius: 8,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  projectIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  feedLoading: {
    gap: 12,
  },
  scrollFeedContainer: {
    height: 280,
    marginBottom: 20,
  },
  verticalMessageScroll: {
    flex: 1,
  },
  messageFeed: {
    gap: 12,
    paddingBottom: 8,
  },
  messageItem: {
    borderRadius: 8,
  },
  messageItemContent: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
  },
  msgBody: {
    flex: 1,
  },
  msgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  msgSender: {
    fontSize: 15,
    fontWeight: '700',
  },
  msgTime: {
    fontSize: 11,
    fontWeight: '500',
  },
  msgEmail: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
    marginBottom: 6,
  },
  msgText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  drawerContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: Dimensions.get('window').width * 0.78,
    borderRightWidth: 1.5,
    borderBottomRightRadius: 12,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 16,
    zIndex: 101,
  },
  drawerHeader: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    borderBottomWidth: 1.5,
  },
  drawerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  drawerAvatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  drawerName: {
    fontSize: 18,
    fontWeight: '800',
  },
  drawerEmail: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: 4,
  },
  drawerContent: {
    flex: 1,
  },
  drawerSectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 8,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  drawerItemPressed: {
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  drawerItemText: {
    fontSize: 14,
    fontWeight: '600',
  },
  drawerDivider: {
    height: 1.5,
    marginVertical: 12,
    marginHorizontal: 24,
  },
  drawerToggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    borderWidth: 1,
    justifyContent: 'center',
  },
  drawerToggleKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  drawerFooter: {
    padding: 24,
    borderTopWidth: 1.5,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  drawerLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  drawerLogoutText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
