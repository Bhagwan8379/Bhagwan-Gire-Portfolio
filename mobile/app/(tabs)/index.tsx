import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  RefreshControl,
  Platform,
  Pressable,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { useGetAllProjectsQuery } from '../../redux/api/projectsApi';
import { useGetAllEducationQuery } from '../../redux/api/educationApi';
import { useGetAllMessagesQuery } from '../../redux/api/contactApi';
import { useAdminLogoutMutation } from '../../redux/api/authApi';
import { setAdmin, toggleTheme } from '../../redux/slices/authSlice';
import { GlassCard } from '../../components/glass-card';
import { SkeletonLoader } from '../../components/skeleton-loader';
import { StudioBackground } from '../../components/studio-background';
import { StudioCrest } from '../../components/studio-crest';
import { AnimatedCounter } from '../../components/animated-counter';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';
import Animated, {
  Easing,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function Dashboard() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { admin } = useSelector((state: RootState) => state.auth);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Pulsing live beacon
  const beaconScale = useSharedValue(1);
  const beaconOpacity = useSharedValue(0.8);

  useEffect(() => {
    beaconScale.value = withRepeat(
      withTiming(2.1, { duration: 1600, easing: Easing.out(Easing.cubic) }),
      -1,
      false
    );
    beaconOpacity.value = withRepeat(
      withTiming(0, { duration: 1600, easing: Easing.out(Easing.cubic) }),
      -1,
      false
    );
  }, [beaconOpacity, beaconScale]);

  const beaconRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: beaconScale.value }],
    opacity: beaconOpacity.value,
  }));

  // Side Drawer state & animations
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const drawerWidth = Math.min(340, Dimensions.get('window').width * 0.8);
  const translateX = useSharedValue(-drawerWidth);
  const overlayOpacity = useSharedValue(0);
  const toggleKnobX = useSharedValue(theme.dark ? 20 : 0);

  useEffect(() => {
    toggleKnobX.value = withSpring(theme.dark ? 20 : 0, {
      damping: 16,
      stiffness: 260,
    });
  }, [theme.dark, toggleKnobX]);

  const toggleKnobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: toggleKnobX.value }],
  }));

  const openDrawer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsDrawerOpen(true);
    translateX.value = withSpring(0, { damping: 20, stiffness: 220 });
    overlayOpacity.value = withTiming(1, { duration: 240 });
  };

  const closeDrawer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    translateX.value = withTiming(-drawerWidth - 16, {
      duration: 210,
      easing: Easing.in(Easing.quad),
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
  const {
    data: projects,
    isLoading: projectsLoading,
    refetch: refetchProjects,
  } = useGetAllProjectsQuery();
  const {
    data: education,
    isLoading: educationLoading,
    refetch: refetchEducation,
  } = useGetAllEducationQuery();
  const {
    data: messages,
    isLoading: messagesLoading,
    refetch: refetchMessages,
  } = useGetAllMessagesQuery();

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
      dispatch(setAdmin(null));
      router.replace('/login');
    }
  };

  const formatMessageTime = (createdAtStr?: string) => {
    if (!createdAtStr) return 'Recent';
    try {
      const date = new Date(createdAtStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Recent';
    }
  };

  const bottomPadding = Math.max(115, insets.bottom + 104);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StudioBackground />

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
              progressBackgroundColor={theme.dark ? '#141518' : '#FFFFFF'}
            />
          }
        >
          {/* Top Studio Header */}
          <Animated.View
            entering={FadeInDown.duration(420).springify()}
            style={styles.header}
          >
            <View style={styles.headerBrandRow}>
              <StudioCrest size={44} />
              <View>
                <Text style={[styles.greeting, { color: theme.primary }]}>
                  {getGreeting()}
                </Text>
                <Text style={[styles.adminName, { color: theme.text }]} numberOfLines={1}>
                  {admin?.name || 'Bhagwan Gire'}
                </Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <PressableIcon icon="menu" onPress={openDrawer} theme={theme} />
              <PressableIcon
                icon="log-out"
                onPress={handleLogout}
                loading={isLoggingOut}
                theme={theme}
              />
            </View>
          </Animated.View>

          {/* Live Status Beacon Pill */}
          <Animated.View
            entering={FadeInDown.delay(60).duration(420).springify()}
            style={styles.statusRow}
          >
            <View
              style={[
                styles.statusPill,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
              ]}
            >
              <View style={styles.beaconWrap}>
                <Animated.View
                  style={[
                    styles.beaconRing,
                    { backgroundColor: theme.primary },
                    beaconRingStyle,
                  ]}
                />
                <View style={[styles.beaconCore, { backgroundColor: theme.primary }]} />
              </View>
              <Text style={[styles.statusPillText, { color: theme.textSecondary }]}>
                STUDIO ADMIN · PORTFOLIO LIVE
              </Text>
            </View>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                dispatch(toggleTheme());
              }}
              style={[
                styles.themeChip,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
              ]}
            >
              <Feather
                name={theme.dark ? 'moon' : 'sun'}
                size={13}
                color={theme.primary}
              />
              <Text style={[styles.themeChipText, { color: theme.textSecondary }]}>
                {theme.dark ? 'Dark' : 'Studio'}
              </Text>
            </Pressable>
          </Animated.View>

          {/* Bento Analytics Grid */}
          <View style={styles.analyticsSection}>
            {/* Left High-Contrast Dark Spotlight Card */}
            <Animated.View
              entering={FadeInDown.delay(110).springify().damping(18)}
              style={styles.spotlightCol}
            >
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/projects');
                }}
                style={({ pressed }) => [
                  styles.spotlightCard,
                  {
                    backgroundColor: theme.spotlightBg,
                    borderColor: theme.dark
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(20,21,24,0.12)',
                  },
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                <View style={styles.spotlightOrb} />

                <View style={styles.spotlightTopRow}>
                  <View style={styles.spotlightIconBox}>
                    <Feather name="layers" size={18} color="#FC4778" />
                  </View>
                  <View style={styles.spotlightChip}>
                    <Text style={styles.spotlightChipText}>WORK</Text>
                  </View>
                </View>

                <View>
                  {projectsLoading ? (
                    <ActivityIndicator
                      size="small"
                      color="#FC4778"
                      style={{ alignSelf: 'flex-start', marginVertical: 6 }}
                    />
                  ) : (
                    <AnimatedCounter
                      value={projects?.length || 0}
                      style={[styles.spotlightCount, { color: theme.spotlightText }]}
                    />
                  )}
                  <Text style={[styles.spotlightLabel, { color: theme.spotlightMuted }]}>
                    ACTIVE PROJECTS
                  </Text>
                </View>
              </Pressable>
            </Animated.View>

            {/* Right Stack: Education + Messages */}
            <View style={styles.rightColumn}>
              <GlassCard
                enteringDelay={160}
                style={styles.horizontalCard}
                contentStyle={styles.horizontalCardContentStyle}
                onPress={() => router.push('/education')}
              >
                <View
                  style={[
                    styles.horizontalCardIconBg,
                    { backgroundColor: theme.primaryGlow },
                  ]}
                >
                  <Feather name="book-open" size={17} color={theme.primary} />
                </View>
                <View style={styles.horizontalCardContent}>
                  {educationLoading ? (
                    <ActivityIndicator
                      size="small"
                      color={theme.primary}
                      style={{ alignSelf: 'flex-start' }}
                    />
                  ) : (
                    <AnimatedCounter
                      value={education?.length || 0}
                      style={[styles.horizontalCardCount, { color: theme.text }]}
                    />
                  )}
                  <Text
                    style={[styles.horizontalCardLabel, { color: theme.textMuted }]}
                  >
                    EDUCATION
                  </Text>
                </View>
                <Feather name="arrow-up-right" size={15} color={theme.textMuted} />
              </GlassCard>

              <GlassCard
                enteringDelay={210}
                style={styles.horizontalCard}
                contentStyle={styles.horizontalCardContentStyle}
                onPress={() => router.push('/messages')}
              >
                <View
                  style={[
                    styles.horizontalCardIconBg,
                    {
                      backgroundColor: theme.dark
                        ? 'rgba(16, 185, 129, 0.14)'
                        : 'rgba(5, 150, 105, 0.09)',
                    },
                  ]}
                >
                  <Feather name="mail" size={17} color={theme.success} />
                </View>
                <View style={styles.horizontalCardContent}>
                  {messagesLoading ? (
                    <ActivityIndicator
                      size="small"
                      color={theme.success}
                      style={{ alignSelf: 'flex-start' }}
                    />
                  ) : (
                    <AnimatedCounter
                      value={messages?.length || 0}
                      style={[styles.horizontalCardCount, { color: theme.text }]}
                    />
                  )}
                  <Text
                    style={[styles.horizontalCardLabel, { color: theme.textMuted }]}
                  >
                    INBOX NOTES
                  </Text>
                </View>
                <Feather name="arrow-up-right" size={15} color={theme.textMuted} />
              </GlassCard>
            </View>
          </View>

          {/* Quick Actions Rail */}
          <Animated.View entering={FadeInDown.delay(240).springify()}>
            <Text style={[styles.sectionHeader, { color: theme.text }]}>
              Quick Actions
            </Text>
          </Animated.View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.actionScroll}
            contentContainerStyle={styles.actionScrollView}
          >
            <ActionButton
              icon="plus"
              label="New Project"
              featured
              onPress={() => router.push('/projects?openAdd=true')}
              theme={theme}
            />
            <ActionButton
              icon="book-open"
              label="Add Education"
              onPress={() => router.push('/education?openAdd=true')}
              theme={theme}
            />
            <ActionButton
              icon="inbox"
              label="Open Inbox"
              onPress={() => router.push('/messages')}
              theme={theme}
            />
            <ActionButton
              icon="mic"
              label="Biometrics"
              onPress={() => router.push('/settings')}
              theme={theme}
            />
          </ScrollView>

          {/* Recent Messages Feed */}
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionHeader, { color: theme.text, marginBottom: 0 }]}>
              Recent Messages
            </Text>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/messages');
              }}
            >
              <Text style={[styles.viewAllText, { color: theme.primary }]}>
                VIEW ALL &rarr;
              </Text>
            </Pressable>
          </View>

          {messagesLoading ? (
            <View style={styles.feedLoading}>
              <SkeletonLoader height={82} borderRadius={22} />
              <SkeletonLoader height={82} borderRadius={22} />
            </View>
          ) : messages && messages.length > 0 ? (
            <View style={styles.messageFeed}>
              {messages.slice(0, 5).map((item, idx) => (
                <GlassCard
                  key={item._id}
                  enteringDelay={260 + idx * 55}
                  style={styles.messageItem}
                  contentStyle={styles.messageItemContent}
                  onPress={() => router.push('/messages')}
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
                    <View style={styles.msgHeader}>
                      <Text
                        style={[styles.msgSender, { color: theme.text }]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <Text style={[styles.msgTime, { color: theme.textMuted }]}>
                        {formatMessageTime(item.createdAt)}
                      </Text>
                    </View>

                    <Text
                      style={[styles.msgEmail, { color: theme.textMuted }]}
                      numberOfLines={1}
                    >
                      {item.email}
                    </Text>

                    <Text
                      style={[styles.msgText, { color: theme.textSecondary }]}
                      numberOfLines={2}
                    >
                      {item.message}
                    </Text>
                  </View>
                </GlassCard>
              ))}
            </View>
          ) : (
            <GlassCard enteringDelay={260} style={styles.emptyCard}>
              <Feather
                name="check-circle"
                size={28}
                color={theme.primary}
                style={{ marginBottom: 10 }}
              />
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                All caught up! No pending inquiries.
              </Text>
            </GlassCard>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Side Drawer */}
      <View
        style={StyleSheet.absoluteFillObject}
        pointerEvents={isDrawerOpen ? 'auto' : 'none'}
      >
        <Animated.View style={[styles.drawerOverlay, overlayAnimatedStyle]}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={closeDrawer} />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawerContainer,
            {
              width: drawerWidth,
              backgroundColor: theme.dark ? '#141518' : '#FAFAFA',
              borderColor: theme.cardBorder,
            },
            drawerAnimatedStyle,
          ]}
        >
          <View style={[styles.drawerHeader, { borderBottomColor: theme.divider }]}>
            <StudioCrest size={54} />
            <Text style={[styles.drawerName, { color: theme.text }]} numberOfLines={1}>
              {admin?.name || 'Bhagwan Gire'}
            </Text>
            <Text
              style={[styles.drawerEmail, { color: theme.textMuted }]}
              numberOfLines={1}
            >
              {admin?.email || 'bhagwangire05@gmail.com'}
            </Text>
          </View>

          <ScrollView
            style={styles.drawerContent}
            contentContainerStyle={{ paddingVertical: 14 }}
          >
            <Text style={[styles.drawerSectionTitle, { color: theme.textMuted }]}>
              WORKSPACE
            </Text>

            <DrawerNavRow
              icon="layers"
              label="Manage Projects"
              color={theme.primary}
              theme={theme}
              onPress={() => {
                closeDrawer();
                router.push('/projects');
              }}
            />
            <DrawerNavRow
              icon="book-open"
              label="Manage Education"
              color={theme.secondary}
              theme={theme}
              onPress={() => {
                closeDrawer();
                router.push('/education');
              }}
            />
            <DrawerNavRow
              icon="mail"
              label="Manage Inbox"
              color={theme.success}
              theme={theme}
              onPress={() => {
                closeDrawer();
                router.push('/messages');
              }}
            />

            <View style={[styles.drawerDivider, { backgroundColor: theme.divider }]} />

            <Text style={[styles.drawerSectionTitle, { color: theme.textMuted }]}>
              PREFERENCES
            </Text>

            <Pressable
              style={[styles.drawerItem, { justifyContent: 'space-between' }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                dispatch(toggleTheme());
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather
                  name={theme.dark ? 'moon' : 'sun'}
                  size={18}
                  color={theme.primary}
                  style={{ marginRight: 14 }}
                />
                <Text style={[styles.drawerItemText, { color: theme.text }]}>
                  Dark Studio
                </Text>
              </View>
              <View
                style={[
                  styles.drawerToggle,
                  {
                    backgroundColor: theme.dark ? theme.primary : '#E2E2E2',
                    borderColor: theme.dark ? theme.primary : 'rgba(43,43,43,0.16)',
                  },
                ]}
              >
                <Animated.View style={[styles.drawerToggleKnob, toggleKnobStyle]} />
              </View>
            </Pressable>
          </ScrollView>

          <View
            style={[
              styles.drawerFooter,
              {
                borderTopColor: theme.divider,
                paddingBottom: Math.max(24, insets.bottom + 12),
              },
            ]}
          >
            <Pressable
              style={({ pressed }) => [
                styles.drawerLogoutBtn,
                {
                  backgroundColor: theme.dark
                    ? 'rgba(239, 68, 68, 0.12)'
                    : 'rgba(220, 38, 38, 0.08)',
                  borderColor: theme.dark
                    ? 'rgba(239, 68, 68, 0.28)'
                    : 'rgba(220, 38, 38, 0.18)',
                },
                pressed && { opacity: 0.75 },
              ]}
              onPress={() => {
                closeDrawer();
                handleLogout();
              }}
            >
              <Feather
                name="log-out"
                size={16}
                color={theme.danger}
                style={{ marginRight: 10 }}
              />
              <Text style={[styles.drawerLogoutText, { color: theme.danger }]}>
                Sign Out
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

function DrawerNavRow({
  icon,
  label,
  color,
  theme,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  color: string;
  theme: any;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.drawerItem,
        pressed && { backgroundColor: theme.primaryGlow },
      ]}
      onPress={onPress}
    >
      <Feather name={icon} size={18} color={color} style={{ marginRight: 14 }} />
      <Text style={[styles.drawerItemText, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
}

function PressableIcon({
  icon,
  onPress,
  loading,
  theme,
}: {
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
  loading?: boolean;
  theme: any;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      onPressIn={() => {
        scale.value = withSpring(0.9, { damping: 14, stiffness: 300 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 260 });
      }}
      disabled={loading}
      style={[
        styles.iconButton,
        {
          backgroundColor: theme.card,
          borderColor: theme.cardBorder,
          shadowColor: theme.shadow,
        },
        animStyle,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={theme.primary} />
      ) : (
        <Feather name={icon} size={18} color={theme.text} />
      )}
    </AnimatedPressable>
  );
}

function ActionButton({
  icon,
  label,
  featured,
  onPress,
  theme,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  featured?: boolean;
  onPress: () => void;
  theme: any;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      onPressIn={() => {
        scale.value = withSpring(0.95, { damping: 14, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 260 });
      }}
      style={[
        styles.actionBtn,
        {
          backgroundColor: featured ? '#141518' : theme.card,
          borderColor: featured ? '#141518' : theme.cardBorder,
          shadowColor: theme.shadow,
        },
        animStyle,
      ]}
    >
      <View
        style={[
          styles.actionIconCircle,
          {
            backgroundColor: featured ? theme.primary : theme.primaryGlow,
          },
        ]}
      >
        <Feather
          name={icon}
          size={14}
          color={featured ? '#FFFFFF' : theme.primary}
        />
      </View>
      <Text
        style={[
          styles.actionBtnText,
          { color: featured ? '#FFFFFF' : theme.text },
        ]}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 10,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  greeting: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  adminName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 2,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 20,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  beaconWrap: {
    width: 10,
    height: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  beaconRing: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  beaconCore: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  themeChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  analyticsSection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 26,
  },
  spotlightCol: {
    flex: 1.05,
  },
  spotlightCard: {
    flex: 1,
    minHeight: 164,
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 6,
  },
  spotlightOrb: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(252, 71, 120, 0.2)',
    top: -36,
    right: -36,
  },
  spotlightTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spotlightIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  spotlightChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(252, 71, 120, 0.18)',
  },
  spotlightChipText: {
    color: '#FC4778',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  spotlightCount: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  spotlightLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 2,
  },
  rightColumn: {
    flex: 1,
    gap: 12,
  },
  horizontalCard: {
    flex: 1,
  },
  horizontalCardContentStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  horizontalCardIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  horizontalCardContent: {
    flex: 1,
  },
  horizontalCardCount: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  horizontalCardLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginTop: 1,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 14,
  },
  actionScroll: {
    marginBottom: 26,
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  actionScrollView: {
    gap: 10,
    paddingRight: 40,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 999,
    paddingLeft: 8,
    paddingRight: 16,
    borderWidth: 1,
    gap: 9,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  viewAllText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  feedLoading: {
    gap: 12,
  },
  messageFeed: {
    gap: 12,
  },
  messageItem: {},
  messageItemContent: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '800',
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
    flex: 1,
    marginRight: 8,
  },
  msgTime: {
    fontSize: 11,
    fontWeight: '600',
  },
  msgEmail: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 5,
  },
  msgText: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyCard: {
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13.5,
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
    borderRightWidth: 1,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 28,
    paddingTop: Platform.OS === 'ios' ? 62 : 44,
    shadowColor: '#000',
    shadowOffset: { width: 8, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 18,
    zIndex: 101,
  },
  drawerHeader: {
    paddingHorizontal: 24,
    paddingBottom: 22,
    borderBottomWidth: 1,
    gap: 10,
  },
  drawerName: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 4,
  },
  drawerEmail: {
    fontSize: 13,
  },
  drawerContent: {
    flex: 1,
  },
  drawerSectionTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    paddingHorizontal: 24,
    marginTop: 12,
    marginBottom: 6,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  drawerItemText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  drawerDivider: {
    height: 1,
    marginVertical: 12,
    marginHorizontal: 24,
  },
  drawerToggle: {
    width: 46,
    height: 26,
    borderRadius: 13,
    padding: 2,
    borderWidth: 1,
    justifyContent: 'center',
  },
  drawerToggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  drawerFooter: {
    padding: 22,
    borderTopWidth: 1,
  },
  drawerLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 999,
    borderWidth: 1,
  },
  drawerLogoutText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
