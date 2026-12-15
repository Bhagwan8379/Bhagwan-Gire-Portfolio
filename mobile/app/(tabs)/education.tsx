import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Modal,
  Pressable,
  TextInput,
  Dimensions,
  RefreshControl,
} from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
} from 'react-native-reanimated';
import { showToast } from '../../utils/toast';
import { useLocalSearchParams } from 'expo-router';
import {
  useGetAllEducationQuery,
  useAddEducationMutation,
  useUpdateEducationMutation,
  useDeleteEducationMutation,
  Education,
} from '../../redux/api/educationApi';
import { FormInput } from '../../components/form-input';
import { HapticButton } from '../../components/haptic-button';
import { GlassCard } from '../../components/glass-card';
import { ListSkeleton } from '../../components/skeleton-loader';
import { StudioBackground } from '../../components/studio-background';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';
import { LinearGradient } from 'expo-linear-gradient';

const { height: screenHeight } = Dimensions.get('window');

export default function EducationTab() {
  const params = useLocalSearchParams();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const { data: educationList = [], isLoading: isFetching, refetch } =
    useGetAllEducationQuery();
  const [addEducation, { isLoading: isAdding }] = useAddEducationMutation();
  const [updateEducation, { isLoading: isUpdating }] = useUpdateEducationMutation();
  const [deleteEducation, { isLoading: isDeleting }] = useDeleteEducationMutation();

  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);

  const [degree, setDegree] = useState('');
  const [stream, setStream] = useState('');
  const [institute, setInstitute] = useState('');
  const [year, setYear] = useState('');
  const [college, setCollege] = useState('');
  const [formErrors, setFormErrors] = useState<any>({});

  useEffect(() => {
    if (params.openAdd === 'true') {
      handleOpenAddModal();
    }
  }, [params.openAdd]);

  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return educationList;
    return educationList.filter(
      (e) =>
        e.degree.toLowerCase().includes(q) ||
        e.stream.toLowerCase().includes(q) ||
        e.institute.toLowerCase().includes(q) ||
        (e.college && e.college.toLowerCase().includes(q))
    );
  }, [searchQuery, educationList]);

  const handleOpenAddModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingEducation(null);
    setDegree('');
    setStream('');
    setInstitute('');
    setYear('');
    setCollege('');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: Education) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingEducation(item);
    setDegree(item.degree);
    setStream(item.stream);
    setInstitute(item.institute);
    setYear(item.year);
    setCollege(item.college || '');
    setFormErrors({});
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const errors: any = {};
    if (!degree.trim()) errors.degree = 'Degree title is required';
    if (!stream.trim()) errors.stream = 'Stream of study is required';
    if (!institute.trim()) errors.institute = 'Institute name is required';
    if (!year.trim()) errors.year = 'Academic Year range is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    const educationData = {
      degree,
      stream,
      institute,
      year,
      college: college.trim() || undefined,
    };

    try {
      if (editingEducation) {
        await updateEducation({ id: editingEducation._id, educationData }).unwrap();
      } else {
        await addEducation(educationData).unwrap();
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsModalOpen(false);
      refetch();
      showToast.success(
        editingEducation ? 'Education Updated!' : 'Education Added!',
        'Your timeline has been updated.'
      );
    } catch (err: any) {
      console.error('Save education error:', err);
      showToast.error(
        'Save Failed',
        err?.data?.message || 'Failed to save education record.'
      );
    }
  };

  const handleDelete = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await deleteEducation(id).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success('Record Deleted', 'Removed from your timeline.');
      refetch();
    } catch (err) {
      console.error('Delete education error:', err);
      showToast.error('Delete Failed', 'Failed to delete education record.');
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
          <Text style={[styles.eyebrow, { color: theme.primary }]}>BACKGROUND</Text>
          <Text style={[styles.title, { color: theme.text }]}>Education</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && { transform: [{ scale: 0.92 }] },
          ]}
          onPress={handleOpenAddModal}
        >
          <LinearGradient
            colors={['#FC4778', '#E5484D']}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <Feather name="plus" size={22} color="#FFFFFF" />
        </Pressable>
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
          placeholder="Search degrees or institutes..."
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

      {/* Education Timeline */}
      {isFetching ? (
        <View style={styles.loadingContainer}>
          <ListSkeleton />
        </View>
      ) : filteredList.length > 0 ? (
        <Animated.FlatList
          data={filteredList}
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
            <View style={styles.timelineItem}>
              <View style={styles.timelineIndicators}>
                <View
                  style={[
                    styles.timelineNode,
                    {
                      backgroundColor: index === 0 ? theme.primary : theme.card,
                      borderColor: theme.primary,
                    },
                  ]}
                />
                {index < filteredList.length - 1 ? (
                  <View style={[styles.timelineLine, { backgroundColor: theme.divider }]} />
                ) : null}
              </View>

              <GlassCard
                enteringDelay={Math.min(index * 65, 320)}
                style={styles.educationCard}
                contentStyle={{ padding: 18 }}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.degreeTitle, { color: theme.text }]}>
                    {item.degree}
                  </Text>
                  <View
                    style={[
                      styles.yearBadge,
                      {
                        backgroundColor: theme.primaryGlow,
                        borderColor: theme.cardBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.yearBadgeText, { color: theme.primary }]}>
                      {item.year}
                    </Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <Feather name="award" size={13} color={theme.primary} />
                  <Text style={[styles.streamText, { color: theme.textSecondary }]}>
                    {item.stream}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Feather name="map-pin" size={13} color={theme.textMuted} />
                  <Text style={[styles.instituteText, { color: theme.textMuted }]}>
                    {item.institute}
                  </Text>
                </View>

                {item.college ? (
                  <View style={styles.metaRow}>
                    <Feather name="book" size={13} color={theme.textMuted} />
                    <Text style={[styles.collegeText, { color: theme.textMuted }]}>
                      {item.college}
                    </Text>
                  </View>
                ) : null}

                <View style={[styles.actions, { borderTopColor: theme.divider }]}>
                  <Pressable
                    style={[
                      styles.actionBtn,
                      {
                        backgroundColor: theme.primaryGlow,
                        borderColor: theme.cardBorder,
                      },
                    ]}
                    onPress={() => handleOpenEditModal(item)}
                  >
                    <Feather name="edit-2" size={13} color={theme.primary} />
                    <Text style={[styles.actionBtnText, { color: theme.primary }]}>
                      Edit
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.actionBtn,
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
                  >
                    <Feather name="trash-2" size={13} color={theme.danger} />
                    <Text style={[styles.actionBtnText, { color: theme.danger }]}>
                      Delete
                    </Text>
                  </Pressable>
                </View>
              </GlassCard>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="book" size={44} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No education records found.
          </Text>
        </View>
      )}

      {/* Slide-Up Studio Modal */}
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalOpen(false)}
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

            <View style={[styles.modalHeader, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingEducation ? 'Edit Education' : 'Add Education'}
              </Text>
              <Pressable onPress={() => setIsModalOpen(false)} style={styles.closeBtn}>
                <Feather name="x" size={22} color={theme.text} />
              </Pressable>
            </View>

            <FlatList
              data={[{ key: 'form' }]}
              renderItem={() => (
                <View style={styles.formContainer}>
                  <FormInput
                    label="Degree (e.g. Bachelor's in CS)"
                    value={degree}
                    onChangeText={setDegree}
                    touched={!!formErrors.degree}
                    error={formErrors.degree}
                  />

                  <FormInput
                    label="Stream / Subject (e.g. Computer Science)"
                    value={stream}
                    onChangeText={setStream}
                    touched={!!formErrors.stream}
                    error={formErrors.stream}
                  />

                  <FormInput
                    label="Institute (e.g. University Name)"
                    value={institute}
                    onChangeText={setInstitute}
                    touched={!!formErrors.institute}
                    error={formErrors.institute}
                  />

                  <FormInput
                    label="College (optional)"
                    value={college}
                    onChangeText={setCollege}
                  />

                  <FormInput
                    label="Academic Year range (e.g. 2021 - 2024)"
                    value={year}
                    onChangeText={setYear}
                    touched={!!formErrors.year}
                    error={formErrors.year}
                  />

                  <HapticButton
                    title={editingEducation ? 'Save Changes' : 'Add Record'}
                    icon="check"
                    onPress={handleSave}
                    loading={isAdding || isUpdating}
                    style={styles.saveBtn}
                  />
                </View>
              )}
              keyExtractor={(item) => item.key}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 44 }}
            />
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
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#FC4778',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 18,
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
  timelineItem: {
    flexDirection: 'row',
    position: 'relative',
  },
  timelineIndicators: {
    width: 18,
    alignItems: 'center',
    marginRight: 14,
  },
  timelineNode: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 22,
    zIndex: 5,
    borderWidth: 2,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    position: 'absolute',
    top: 34,
    bottom: -22,
    left: 8,
  },
  educationCard: {
    flex: 1,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 8,
  },
  degreeTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
    flex: 1,
  },
  yearBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  yearBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  streamText: {
    fontSize: 13.5,
    fontWeight: '600',
    flex: 1,
  },
  instituteText: {
    fontSize: 13,
    flex: 1,
  },
  collegeText: {
    fontSize: 13,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionBtnText: {
    fontSize: 12,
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
    height: screenHeight * 0.78,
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
  modalHeader: {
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
  formContainer: {
    padding: 22,
  },
  saveBtn: {
    marginTop: 12,
  },
});
