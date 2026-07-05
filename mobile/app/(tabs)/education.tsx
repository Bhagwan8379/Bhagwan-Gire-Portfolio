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
  Dimensions,
  RefreshControl,
} from 'react-native';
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
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';
import { LinearGradient } from 'expo-linear-gradient';

const { height: screenHeight } = Dimensions.get('window');

export default function EducationTab() {
  const params = useLocalSearchParams();

  // Queries & Mutations
  const { data: educationList = [], isLoading: isFetching, refetch } = useGetAllEducationQuery();
  const [addEducation, { isLoading: isAdding }] = useAddEducationMutation();
  const [updateEducation, { isLoading: isUpdating }] = useUpdateEducationMutation();
  const [deleteEducation, { isLoading: isDeleting }] = useDeleteEducationMutation();

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredList, setFilteredList] = useState<Education[]>([]);

  // Form Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);

  // Form Fields
  const [degree, setDegree] = useState('');
  const [stream, setStream] = useState('');
  const [institute, setInstitute] = useState('');
  const [year, setYear] = useState('');
  const [college, setCollege] = useState('');
  const [formErrors, setFormErrors] = useState<any>({});

  // Auto-open Add Form if navigated with query param
  useEffect(() => {
    if (params.openAdd === 'true') {
      handleOpenAddModal();
    }
  }, [params.openAdd]);

  // Handle Search Filter
  useEffect(() => {
    if (!educationList) return;
    const filtered = educationList.filter(
      (e) =>
        e.degree.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.stream.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.institute.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.college && e.college.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    setFilteredList(filtered);
  }, [searchQuery, educationList]);

  const handleOpenAddModal = () => {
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
    if (!year.trim()) errors.year = 'Academic Year range is required (e.g. 2021 - 2024)';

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
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        await addEducation(educationData).unwrap();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setIsModalOpen(false);
      refetch();
      showToast.success(editingEducation ? 'Education Updated!' : 'Education Added!', 'Your timeline has been updated.');
    } catch (err: any) {
      console.error('Save education error:', err);
      showToast.error('Save Failed', err?.data?.message || 'Failed to save education record.');
    }
  };

  const handleDelete = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await deleteEducation(id).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success('Record Deleted', 'The education entry was removed from your timeline.');
      refetch();
    } catch (err) {
      console.error('Delete education error:', err);
      showToast.error('Delete Failed', 'Failed to delete education. Please try again.');
    }
  };

  const theme = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Education</Text>
        <Pressable style={styles.addButton} onPress={handleOpenAddModal}>
          <LinearGradient
            colors={theme.dark ? ['#8B5CF6', '#6366F1'] : ['#7C3AED', '#4F46E5']}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
          <Feather name="plus" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Search Input */}
      <View style={[styles.searchContainer, { backgroundColor: theme.dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)', borderColor: theme.cardBorder }]}>
        <Feather name="search" size={18} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search education..."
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

      {/* Education List */}
      {isFetching ? (
        <View style={styles.loadingContainer}>
          <ListSkeleton />
        </View>
      ) : filteredList.length > 0 ? (
        <FlatList
          data={filteredList}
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
          renderItem={({ item, index }) => (
            <View style={styles.timelineItem}>
              {/* Vertical timeline details */}
              <View style={styles.timelineIndicators}>
                <View style={[styles.timelineNode, { backgroundColor: theme.primary, borderColor: theme.background }]} />
                {index < filteredList.length - 1 && <View style={[styles.timelineLine, { backgroundColor: theme.divider }]} />}
              </View>
              
              <GlassCard style={[styles.educationCard, { shadowColor: theme.shadow }]}>
                <View style={styles.cardHeader}>
                  <Text style={[styles.degreeTitle, { color: theme.text }]}>{item.degree}</Text>
                  <Text style={[styles.yearBadge, { color: theme.primary, backgroundColor: theme.primaryGlow }]}>{item.year}</Text>
                </View>
                <Text style={[styles.streamText, { color: theme.text }]}>🎓 {item.stream}</Text>
                <Text style={[styles.instituteText, { color: theme.textMuted }]}>🏢 {item.institute}</Text>
                {item.college ? (
                  <Text style={[styles.collegeText, { color: theme.textMuted }]}>🏫 {item.college}</Text>
                ) : null}
                
                <View style={[styles.actions, { borderTopColor: theme.divider }]}>
                  <Pressable
                    style={[
                      styles.actionBtn, 
                      styles.editBtn,
                      { 
                        backgroundColor: theme.primaryGlow, 
                        borderColor: theme.cardBorder 
                      }
                    ]}
                    onPress={() => handleOpenEditModal(item)}
                  >
                    <Feather name="edit-2" size={15} color={theme.primary} style={{ marginRight: 6 }} />
                    <Text style={[styles.actionBtnText, { color: theme.primary }]}>Edit</Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.actionBtn, 
                      styles.deleteBtn,
                      { 
                        backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.08)' : 'rgba(220, 38, 38, 0.06)', 
                        borderColor: theme.dark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(220, 38, 38, 0.15)' 
                      }
                    ]}
                    onPress={() => handleDelete(item._id)}
                    disabled={isDeleting}
                  >
                    <Feather name="trash-2" size={15} color={theme.danger} style={{ marginRight: 6 }} />
                    <Text style={[styles.actionBtnText, { color: theme.danger }]}>Delete</Text>
                  </Pressable>
                </View>
              </GlassCard>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="book" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>No education records found.</Text>
        </View>
      )}

      {/* Slide-Up Form Modal */}
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.dark ? '#0F0F12' : '#FFFFFF', borderColor: theme.cardBorder }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingEducation ? '✨ Edit Education' : '✨ Add Education'}
              </Text>
              <Pressable onPress={() => setIsModalOpen(false)} style={styles.closeBtn}>
                <Feather name="x" size={24} color={theme.text} />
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
                    label="College (e.g. Dr. Ambedkar College)"
                    value={college}
                    onChangeText={setCollege}
                  />

                  <FormInput
                    label="Academic Year range (e.g. 2021 - 2024)"
                    value={year}
                    onChangeText={setYear}
                    touched={!!formErrors.year}
                    error={formErrors.year}
                    placeholder="e.g. 2021 - 2024"
                  />

                  <HapticButton
                    title={editingEducation ? 'Save Changes' : 'Add Record'}
                    onPress={handleSave}
                    loading={isAdding || isUpdating}
                    style={styles.saveBtn}
                  />
                </View>
              )}
              keyExtractor={(item) => item.key}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 40 }}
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
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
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
  timelineItem: {
    flexDirection: 'row',
    position: 'relative',
  },
  timelineIndicators: {
    width: 20,
    alignItems: 'center',
    marginRight: 16,
  },
  timelineNode: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 22,
    zIndex: 5,
    borderWidth: 2.5,
  },
  timelineLine: {
    width: 2.5,
    flex: 1,
    position: 'absolute',
    top: 22,
    bottom: -22,
    left: 9,
  },
  educationCard: {
    flex: 1,
    marginBottom: 20,
    padding: 20,
    borderRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  degreeTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  yearBadge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  streamText: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  instituteText: {
    fontSize: 13,
    fontWeight: '400',
    marginBottom: 4,
  },
  collegeText: {
    fontSize: 13,
    fontWeight: '400',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    borderTopWidth: 1.5,
    marginTop: 16,
    paddingTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  editBtn: {
    // Overridden dynamically
  },
  deleteBtn: {
    // Overridden dynamically
  },
  actionBtnText: {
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
  modalHeader: {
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
  formContainer: {
    padding: 24,
  },
  saveBtn: {
    marginTop: 16,
  },
});
