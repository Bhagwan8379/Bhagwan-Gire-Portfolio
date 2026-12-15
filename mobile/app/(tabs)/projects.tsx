import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Modal,
  Image,
  Pressable,
  TextInput,
  Dimensions,
  RefreshControl,
  ScrollView,
} from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
} from 'react-native-reanimated';
import { showToast } from '../../utils/toast';
import { useLocalSearchParams } from 'expo-router';
import {
  useGetAllProjectsQuery,
  useAddProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  Project,
} from '../../redux/api/projectsApi';
import { FormInput } from '../../components/form-input';
import { HapticButton } from '../../components/haptic-button';
import { GlassCard } from '../../components/glass-card';
import { ListSkeleton } from '../../components/skeleton-loader';
import { StudioBackground } from '../../components/studio-background';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';
import { LinearGradient } from 'expo-linear-gradient';

const { height: screenHeight } = Dimensions.get('window');

export default function ProjectsTab() {
  const params = useLocalSearchParams();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const { data: projects = [], isLoading: isFetching, refetch } =
    useGetAllProjectsQuery();
  const [addProject, { isLoading: isAdding }] = useAddProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState('All');

  // Form Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [technology, setTechnology] = useState('');
  const [onlineLink, setOnlineLink] = useState('');
  const [heroUri, setHeroUri] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<any>({});

  useEffect(() => {
    if (params.openAdd === 'true') {
      handleOpenAddModal();
    }
  }, [params.openAdd]);

  const techFilters = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => {
      p.technology.forEach((t) => {
        const clean = t.trim();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    const top = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([tag]) => tag);
    return ['All', ...top];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return projects.filter((p) => {
      const matchesTech =
        selectedTech === 'All' ||
        p.technology.some((t) => t.trim().toLowerCase() === selectedTech.toLowerCase());
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.technology.some((t) => t.toLowerCase().includes(q));
      return matchesTech && matchesSearch;
    });
  }, [projects, searchQuery, selectedTech]);

  const handleOpenAddModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingProject(null);
    setName('');
    setDesc('');
    setTechnology('');
    setOnlineLink('');
    setHeroUri(null);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (project: Project) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingProject(project);
    setName(project.name);
    setDesc(project.desc);
    setTechnology(project.technology.join(', '));
    setOnlineLink(project.onlineLink);
    setHeroUri(null);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handlePickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showToast.warning(
        'Permission Denied',
        'Gallery access is required to upload project thumbnails.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setHeroUri(result.assets[0].uri);
    }
  };

  const validateForm = () => {
    const errors: any = {};
    if (!name.trim()) errors.name = 'Project Name is required';
    if (!desc.trim()) errors.desc = 'Description is required';
    if (!technology.trim()) errors.technology = 'Technologies are required';
    if (!onlineLink.trim()) errors.onlineLink = 'Live URL is required';
    if (!heroUri && !editingProject) errors.hero = 'Project thumbnail image is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('desc', desc);
    formData.append('technology', technology);
    formData.append('onlineLink', onlineLink);

    if (heroUri) {
      const filename = heroUri.split('/').pop() || 'upload.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append('hero', {
        uri: heroUri,
        name: filename,
        type,
      } as any);
    } else if (editingProject) {
      formData.append('hero', editingProject.hero);
    }

    try {
      if (editingProject) {
        await updateProject({ id: editingProject._id, formData }).unwrap();
      } else {
        await addProject(formData).unwrap();
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsModalOpen(false);
      refetch();
      showToast.success(
        editingProject ? 'Project Updated!' : 'Project Added!',
        'Your portfolio has been updated.'
      );
    } catch (err: any) {
      console.error('Save project error:', err);
      showToast.error('Save Failed', err?.data?.message || 'Failed to save project.');
    }
  };

  const handleDelete = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await deleteProject(id).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success('Project Deleted', 'Removed from your portfolio.');
      refetch();
    } catch (err) {
      console.error('Delete project error:', err);
      showToast.error('Delete Failed', 'Failed to delete the project.');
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
          <Text style={[styles.eyebrow, { color: theme.primary }]}>PORTFOLIO WORK</Text>
          <Text style={[styles.title, { color: theme.text }]}>Projects</Text>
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
          placeholder="Search projects or stack..."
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

      {/* Tech Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {techFilters.map((tag) => {
          const active = selectedTech === tag;
          return (
            <Pressable
              key={tag}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedTech(tag);
              }}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active
                    ? theme.dark
                      ? theme.primary
                      : '#141518'
                    : theme.card,
                  borderColor: active ? 'transparent' : theme.cardBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {tag}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Projects List */}
      {isFetching ? (
        <View style={styles.loadingContainer}>
          <ListSkeleton />
        </View>
      ) : filteredProjects.length > 0 ? (
        <Animated.FlatList
          data={filteredProjects}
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
              enteringDelay={Math.min(index * 60, 300)}
              style={styles.projectCard}
              contentStyle={{ padding: 14 }}
            >
              <View style={styles.imageFrame}>
                <Image
                  source={{ uri: item.hero }}
                  style={styles.projectImage}
                  resizeMode="cover"
                />
                <View style={styles.indexPill}>
                  <Text style={styles.indexPillText}>
                    {String(index + 1).padStart(2, '0')}
                  </Text>
                </View>
              </View>

              <View style={styles.projectInfo}>
                <Text style={[styles.projectName, { color: theme.text }]}>
                  {item.name}
                </Text>
                <Text
                  style={[styles.projectDesc, { color: theme.textMuted }]}
                  numberOfLines={3}
                >
                  {item.desc}
                </Text>

                <View style={styles.tagContainer}>
                  {item.technology.map((tech, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.tag,
                        {
                          backgroundColor: theme.dark
                            ? 'rgba(255,255,255,0.06)'
                            : '#FFFFFF',
                          borderColor: theme.cardBorder,
                        },
                      ]}
                    >
                      <Text style={[styles.tagText, { color: theme.textSecondary }]}>
                        {tech.trim()}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={[styles.projectActions, { borderTopColor: theme.divider }]}>
                  {item.onlineLink ? (
                    <Text
                      style={[styles.linkText, { color: theme.primary }]}
                      numberOfLines={1}
                    >
                      {item.onlineLink}
                    </Text>
                  ) : (
                    <View />
                  )}

                  <View style={styles.btnGroup}>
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
                      <Feather name="edit-2" size={15} color={theme.primary} />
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
                      <Feather name="trash-2" size={15} color={theme.danger} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </GlassCard>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="folder" size={44} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            No projects found matching filter.
          </Text>
        </View>
      )}

      {/* Slide-Up Studio Sheet Modal */}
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
                {editingProject ? 'Edit Project' : 'New Project'}
              </Text>
              <Pressable onPress={() => setIsModalOpen(false)} style={styles.closeBtn}>
                <Feather name="x" size={22} color={theme.text} />
              </Pressable>
            </View>

            <FlatList
              data={[{ key: 'form' }]}
              renderItem={() => (
                <View style={styles.formContainer}>
                  <Pressable
                    style={[
                      styles.imagePicker,
                      {
                        borderColor: theme.cardBorder,
                        backgroundColor: theme.dark
                          ? 'rgba(255, 255, 255, 0.02)'
                          : '#FFFFFF',
                      },
                    ]}
                    onPress={handlePickImage}
                  >
                    {heroUri || (editingProject && editingProject.hero) ? (
                      <View style={styles.imagePreviewContainer}>
                        <Image
                          source={{ uri: heroUri || editingProject?.hero }}
                          style={styles.pickedImage}
                        />
                        <View style={styles.changeImageOverlay}>
                          <Feather name="camera" size={22} color="#FFFFFF" />
                          <Text style={styles.changeImageText}>Change Cover</Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.placeholderPicker}>
                        <Feather name="image" size={30} color={theme.primary} />
                        <Text
                          style={[
                            styles.placeholderPickerText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          Tap to Pick Project Cover
                        </Text>
                        {formErrors.hero ? (
                          <Text style={[styles.formError, { color: theme.danger }]}>
                            {formErrors.hero}
                          </Text>
                        ) : null}
                      </View>
                    )}
                  </Pressable>

                  <FormInput
                    label="Project Name"
                    value={name}
                    onChangeText={setName}
                    touched={!!formErrors.name}
                    error={formErrors.name}
                  />

                  <FormInput
                    label="Description"
                    value={desc}
                    onChangeText={setDesc}
                    touched={!!formErrors.desc}
                    error={formErrors.desc}
                    multiline
                    numberOfLines={4}
                    style={{ height: 96, paddingTop: 12 }}
                  />

                  <FormInput
                    label="Technologies (comma separated)"
                    value={technology}
                    onChangeText={setTechnology}
                    touched={!!formErrors.technology}
                    error={formErrors.technology}
                  />

                  <FormInput
                    label="Live Application URL"
                    value={onlineLink}
                    onChangeText={setOnlineLink}
                    touched={!!formErrors.onlineLink}
                    error={formErrors.onlineLink}
                    keyboardType="url"
                    autoCapitalize="none"
                  />

                  <HapticButton
                    title={editingProject ? 'Save Changes' : 'Publish Project'}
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
    marginBottom: 12,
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
  filterScroll: {
    maxHeight: 42,
    marginBottom: 14,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: 'center',
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  projectCard: {
    marginBottom: 18,
  },
  imageFrame: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
  },
  projectImage: {
    width: '100%',
    height: 175,
    backgroundColor: 'rgba(120,120,120,0.08)',
  },
  indexPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(20, 21, 24, 0.84)',
  },
  indexPillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  projectInfo: {
    paddingTop: 14,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  projectName: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  projectDesc: {
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 14,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 16,
  },
  tag: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  projectActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    height: screenHeight * 0.86,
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
  imagePicker: {
    width: '100%',
    height: 175,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  imagePreviewContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  pickedImage: {
    width: '100%',
    height: '100%',
  },
  changeImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeImageText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  placeholderPicker: {
    alignItems: 'center',
    padding: 20,
  },
  placeholderPickerText: {
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: 10,
  },
  formError: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 8,
  },
  saveBtn: {
    marginTop: 12,
  },
});
