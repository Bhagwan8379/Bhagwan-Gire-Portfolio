import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Modal,
  Image,
  Pressable,
  TextInput,
  ActivityIndicator,
  Platform,
  Dimensions,
  RefreshControl,
} from 'react-native';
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
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/useTheme';
import { LinearGradient } from 'expo-linear-gradient';

const { height: screenHeight } = Dimensions.get('window');

export default function ProjectsTab() {
  const params = useLocalSearchParams();
  
  // Queries & Mutations
  const { data: projects = [], isLoading: isFetching, refetch } = useGetAllProjectsQuery();
  const [addProject, { isLoading: isAdding }] = useAddProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);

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

  // Auto-open Add Form if navigated with query param
  useEffect(() => {
    if (params.openAdd === 'true') {
      handleOpenAddModal();
    }
  }, [params.openAdd]);

  // Handle Search Filtering
  useEffect(() => {
    if (!projects) return;
    const filtered = projects.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.technology.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    setFilteredProjects(filtered);
  }, [searchQuery, projects]);

  const handleOpenAddModal = () => {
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
    setEditingProject(project);
    setName(project.name);
    setDesc(project.desc);
    setTechnology(project.technology.join(', '));
    setOnlineLink(project.onlineLink);
    setHeroUri(null); // No new image picked yet
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handlePickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showToast.warning('Permission Denied', 'Gallery access is required to upload project thumbnails.');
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
    formData.append('technology', technology); // Server handles split(",")
    formData.append('onlineLink', onlineLink);

    if (heroUri) {
      const filename = heroUri.split('/').pop() || 'upload.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image/jpeg`;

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
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        await addProject(formData).unwrap();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setIsModalOpen(false);
      refetch();
      showToast.success(editingProject ? 'Project Updated!' : 'Project Added!', 'Your portfolio has been updated.');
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
      showToast.success('Project Deleted', 'The project was removed from your portfolio.');
      refetch();
    } catch (err) {
      console.error('Delete project error:', err);
      showToast.error('Delete Failed', 'Failed to delete the project. Please try again.');
    }
  };

  const theme = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Projects</Text>
        <Pressable
          style={styles.addButton}
          onPress={handleOpenAddModal}
        >
          <LinearGradient
            colors={theme.dark ? ['#8B5CF6', '#6366F1'] : ['#7C3AED', '#4F46E5']}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
          <Feather name="plus" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: theme.dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)', borderColor: theme.cardBorder }]}>
        <Feather name="search" size={18} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search projects..."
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

      {/* Projects List */}
      {isFetching ? (
        <View style={styles.loadingContainer}>
          <ListSkeleton />
        </View>
      ) : filteredProjects.length > 0 ? (
        <FlatList
          data={filteredProjects}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <GlassCard style={[styles.projectCard, { shadowColor: theme.shadow }]}>
              <Image source={{ uri: item.hero }} style={styles.projectImage} resizeMode="cover" />
              <View style={styles.projectInfo}>
                <Text style={[styles.projectName, { color: theme.text }]}>{item.name}</Text>
                <Text style={[styles.projectDesc, { color: theme.textMuted }]} numberOfLines={3}>
                  {item.desc}
                </Text>
                <View style={styles.tagContainer}>
                  {item.technology.map((tech, idx) => (
                    <View key={idx} style={[styles.tag, { backgroundColor: theme.primaryGlow, borderColor: theme.cardBorder }]}>
                      <Text style={[styles.tagText, { color: theme.primary }]}>{tech.trim()}</Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.projectActions, { borderTopColor: theme.divider }]}>
                  {item.onlineLink ? (
                    <Text style={[styles.linkText, { color: theme.secondary }]} numberOfLines={1}>
                      🔗 {item.onlineLink}
                    </Text>
                  ) : (
                    <View />
                  )}
                  <View style={styles.btnGroup}>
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
                      <Feather name="edit-2" size={16} color={theme.primary} />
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
                      <Feather name="trash-2" size={16} color={theme.danger} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </GlassCard>
          )}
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
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="folder" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>No projects found matching query.</Text>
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
                {editingProject ? '✨ Edit Project' : '✨ Add Project'}
              </Text>
              <Pressable
                onPress={() => setIsModalOpen(false)}
                style={styles.closeBtn}
              >
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>

            <FlatList
              data={[{ key: 'form' }]}
              renderItem={() => (
                <View style={styles.formContainer}>
                  {/* Image Picker */}
                  <Pressable style={[styles.imagePicker, { borderColor: theme.cardBorder, backgroundColor: theme.dark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(139, 92, 246, 0.02)' }]} onPress={handlePickImage}>
                    {heroUri || (editingProject && editingProject.hero) ? (
                      <View style={styles.imagePreviewContainer}>
                        <Image
                          source={{ uri: heroUri || editingProject?.hero }}
                          style={styles.pickedImage}
                        />
                        <View style={styles.changeImageOverlay}>
                          <Feather name="camera" size={24} color="#FFFFFF" />
                          <Text style={styles.changeImageText}>Change Image</Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.placeholderPicker}>
                        <Feather name="image" size={32} color={theme.textMuted} />
                        <Text style={[styles.placeholderPickerText, { color: theme.textMuted }]}>Pick Project Cover Image</Text>
                        {formErrors.hero && <Text style={[styles.formError, { color: theme.danger }]}>{formErrors.hero}</Text>}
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
                    style={{ height: 100, paddingTop: 12 }}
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
                    title={editingProject ? 'Save Changes' : 'Add Project'}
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
  projectCard: {
    marginBottom: 20,
    padding: 0,
    borderRadius: 8,
    overflow: 'hidden',
  },
  projectImage: {
    width: '100%',
    height: 160,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  projectInfo: {
    padding: 20,
  },
  projectName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  projectDesc: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
    marginBottom: 16,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  tag: {
    borderWidth: 1.5,
    borderRadius: 4,
    paddingHorizontal: 10,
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
    borderTopWidth: 1.5,
    paddingTop: 16,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
    marginRight: 12,
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 6,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBtn: {
    // Overridden dynamically
  },
  deleteBtn: {
    // Overridden dynamically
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
    height: screenHeight * 0.85,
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
  imagePicker: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeImageText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  placeholderPicker: {
    alignItems: 'center',
    padding: 20,
  },
  placeholderPickerText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
  },
  formError: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 8,
  },
  saveBtn: {
    marginTop: 16,
  },
});
