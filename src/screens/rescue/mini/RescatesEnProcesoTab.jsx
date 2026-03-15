import React, { useEffect, useState, useCallback } from 'react';
import {
  Alert,
  ScrollView,
  RefreshControl,
  Platform,
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { ref, onValue, update } from 'firebase/database';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../../context/SettingsContext';

import { db } from '../../../config/firebaseConfig';
import {
  Container,
  RescatesList,
  RescateCard,
  CardHeader,
  AnimalAvatar,
  AnimalInitial,
  CardContent,
  CardTitle,
  StatusChip,
  StatusText,
  CardDescription,
  InfoRow,
  InfoIcon,
  InfoText,
  ActionContainer,
  ActionButton,
  ActionButtonText,
  PhotoPreview,
  PhotoContainer,
  EmptyState,
  EmptyIcon,
  EmptyTitle,
  EmptySubtitle,
  LoadingContainer,
  LoadingText,
  ProgressContainer,
  ProgressText,
  FinalizarButton,
  FinalizarButtonText,
} from '../../../styles/RescatesStyles';

const CLOUDINARY_CONFIG = {
  uploadPreset: 'animtech_rescates',
  url: 'https://api.cloudinary.com/v1_1/ddhc9nbli/image/upload',
};

const RescatesEnProcesoTab = ({ userProfile }) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';

  const [rescatesEnProceso, setRescatesEnProceso] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(null);
  const [cameraPermission, setCameraPermission] = useState(null);
  const [galleryPermission, setGalleryPermission] = useState(null);
  const [uploadProgress, setUploadProgress] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [comentarioInput, setComentarioInput] = useState('');
  const [rescateActual, setRescateActual] = useState(null);

  useEffect(() => {
    verificarPermisos();
  }, []);

  const verificarPermisos = async () => {
    try {
      const cameraStatus = await ImagePicker.getCameraPermissionsAsync();
      const galleryStatus = await ImagePicker.getMediaLibraryPermissionsAsync();
      setCameraPermission(cameraStatus.status === 'granted');
      setGalleryPermission(galleryStatus.status === 'granted');
    } catch (error) {
      console.error('Error verificando permisos:', error);
    }
  };

  const getAnimalInitial = useCallback((descripcion = '') => {
    const desc = descripcion.toLowerCase();

    if (
      desc.includes('perro') ||
      desc.includes('cachorro') ||
      desc.includes('dog') ||
      desc.includes('puppy')
    ) return '🐕';

    if (
      desc.includes('gato') ||
      desc.includes('gatito') ||
      desc.includes('cat') ||
      desc.includes('kitten')
    ) return '🐱';

    if (
      desc.includes('ave') ||
      desc.includes('pájaro') ||
      desc.includes('pajaro') ||
      desc.includes('bird')
    ) return '🐦';

    return '🐾';
  }, []);

  const getTimeAgo = useCallback((fecha) => {
    if (!fecha) return t('rescues.common.date_not_available');

    const then = new Date(fecha);
    if (Number.isNaN(then.getTime())) return t('rescues.common.invalid_date');

    const diffInMinutes = Math.floor((Date.now() - then.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return t('rescues.common.just_now');
    if (diffInMinutes < 60) return t('rescues.common.minutes_ago', { count: diffInMinutes });
    if (diffInMinutes < 1440) {
      return t('rescues.common.hours_ago', { count: Math.floor(diffInMinutes / 60) });
    }

    const diffInDays = Math.floor(diffInMinutes / 1440);
    if (diffInDays === 1) return t('rescues.common.one_day_ago');
    if (diffInDays < 7) return t('rescues.common.days_ago', { count: diffInDays });

    return t('rescues.common.weeks_ago', { count: Math.floor(diffInDays / 7) });
  }, [t]);

  useEffect(() => {
    if (!userProfile?.id) {
      setRescatesEnProceso([]);
      setLoading(false);
      return;
    }

    const rescatesRef = ref(db, 'rescates');

    const unsubscribe = onValue(
      rescatesRef,
      (snapshot) => {
        const data = snapshot.val();

        if (!data) {
          setRescatesEnProceso([]);
          setLoading(false);
          setRefreshing(false);
          return;
        }

        const lista = Object.entries(data)
          .filter(([_, rescate]) => {
            const enProceso =
              rescate.estado === 'en_proceso' || rescate.estado === 'asignado';

            return enProceso && rescate.ayudanteId === userProfile.id;
          })
          .map(([id, rescate]) => ({
            id,
            ...rescate,
            fechaOriginal: rescate.fecha,
          }))
          .sort((a, b) => (b.fechaAsignacion || 0) - (a.fechaAsignacion || 0));

        setRescatesEnProceso(lista);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error escuchando rescates en proceso:', error);
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, [userProfile]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
  }, []);

  const subirFotoCloudinary = async (imageUri, rescateId) => {
    setUploadProgress((prev) => ({ ...prev, [rescateId]: 10 }));

    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: `rescate_${rescateId}_${Date.now()}.jpg`,
    });
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    formData.append('folder', 'animtech/rescates');

    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => ({
        ...prev,
        [rescateId]: Math.min((prev[rescateId] || 10) + 15, 85),
      }));
    }, 400);

    try {
      const response = await fetch(CLOUDINARY_CONFIG.url, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      clearInterval(progressInterval);

      if (!response.ok || !data?.secure_url) {
        throw new Error(data?.error?.message || t('rescues.progress.photo_upload_failed'));
      }

      setUploadProgress((prev) => ({ ...prev, [rescateId]: 100 }));

      setTimeout(() => {
        setUploadProgress((prev) => {
          const nuevo = { ...prev };
          delete nuevo[rescateId];
          return nuevo;
        });
      }, 1200);

      return data.secure_url;
    } catch (error) {
      clearInterval(progressInterval);
      setUploadProgress((prev) => {
        const nuevo = { ...prev };
        delete nuevo[rescateId];
        return nuevo;
      });
      throw error;
    }
  };

  const solicitarPermisosCamara = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    const ok = status === 'granted';
    setCameraPermission(ok);

    if (!ok) {
      Alert.alert(t('common.error'), t('rescues.progress.camera_permission_needed'));
    }

    return ok;
  };

  const solicitarPermisosGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const ok = status === 'granted';
    setGalleryPermission(ok);

    if (!ok) {
      Alert.alert(t('common.error'), t('rescues.progress.gallery_permission_needed'));
    }

    return ok;
  };

  const guardarFotoEnRescate = async (rescateId, asset, fuente) => {
    setUploadingPhoto(rescateId);

    try {
      const photoUrl = await subirFotoCloudinary(asset.uri, rescateId);

      await update(ref(db, `rescates/${rescateId}`), {
        fotoProgreso: photoUrl,
        fechaFoto: Date.now(),
        metadata: {
          fuente,
          width: asset.width || null,
          height: asset.height || null,
          plataforma: Platform.OS,
        },
      });

      Alert.alert(
        t('rescues.progress.photo_saved_title'),
        t('rescues.progress.photo_saved_message')
      );
    } catch (error) {
      console.error('Error guardando foto:', error);
      Alert.alert(t('common.error'), error?.message || t('rescues.progress.photo_save_error'));
    } finally {
      setUploadingPhoto(null);
    }
  };

  const tomarFoto = async (rescateId) => {
    const ok = cameraPermission || (await solicitarPermisosCamara());
    if (!ok) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      exif: false,
    });

    if (!result.canceled && result.assets?.[0]) {
      await guardarFotoEnRescate(rescateId, result.assets[0], 'camara');
    }
  };

  const seleccionarFoto = async (rescateId) => {
    const ok = galleryPermission || (await solicitarPermisosGaleria());
    if (!ok) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      exif: false,
    });

    if (!result.canceled && result.assets?.[0]) {
      await guardarFotoEnRescate(rescateId, result.assets[0], 'galeria');
    }
  };

  const mostrarOpcionesFoto = (rescateId) => {
    Alert.alert(
      t('rescues.progress.photo_options_title'),
      t('rescues.progress.photo_options_message'),
      [
        { text: t('rescues.progress.take_photo'), onPress: () => tomarFoto(rescateId) },
        { text: t('rescues.progress.choose_gallery'), onPress: () => seleccionarFoto(rescateId) },
        { text: t('common.cancel'), style: 'cancel' },
      ]
    );
  };

  const abrirModalComentario = (rescate) => {
    setRescateActual(rescate);
    setComentarioInput(rescate?.comentarioFinal || '');
    setModalVisible(true);
  };

  const cerrarModalComentario = () => {
    setModalVisible(false);
    setRescateActual(null);
    setComentarioInput('');
  };

  const completarRescate = async (rescate, comentario) => {
    try {
      const payload = {
        estado: 'finalizado',
        fechaFinalizacion: Date.now(),
        finalizadoPor: userProfile?.id || null,
      };

      if (comentario?.trim()) {
        payload.comentarioFinal = comentario.trim();
      }

      await update(ref(db, `rescates/${rescate.id}`), payload);

      const textoContacto = rescate?.contacto?.tieneContacto
        ? t('rescues.progress.finish_contact_hint')
        : '';

      Alert.alert(
        t('rescues.progress.finished_title'),
        `${t('rescues.progress.finished_message')}${textoContacto}`
      );
    } catch (error) {
      console.error('Error finalizando rescate:', error);
      Alert.alert(t('common.error'), t('rescues.progress.finish_error'));
    }
  };

  const finalizarRescate = (rescate) => {
    if (!rescate?.fotoProgreso) {
      Alert.alert(
        t('rescues.progress.photo_required_title'),
        t('rescues.progress.photo_required_message'),
        [
          {
            text: t('rescues.progress.add_photo'),
            onPress: () => mostrarOpcionesFoto(rescate.id),
          },
          { text: t('common.cancel'), style: 'cancel' },
        ]
      );
      return;
    }

    Alert.alert(
      t('rescues.progress.confirm_finish_title'),
      t('rescues.progress.confirm_finish_message'),
      [
        {
          text: t('rescues.progress.finish_without_comment'),
          onPress: () => completarRescate(rescate, null),
        },
        {
          text: t('rescues.progress.add_comment'),
          onPress: () => abrirModalComentario(rescate),
        },
        { text: t('common.cancel'), style: 'cancel' },
      ]
    );
  };

  const finalizarConComentario = () => {
    if (!rescateActual) return;
    completarRescate(rescateActual, comentarioInput);
    cerrarModalComentario();
  };

  if (loading) {
    return (
      <Container dark={isDark}>
        <LoadingContainer>
          <LoadingText dark={isDark}>{t('rescues.progress.loading')}</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  if (!userProfile?.id) {
    return (
      <Container dark={isDark}>
        <EmptyState>
          <EmptyIcon>🔐</EmptyIcon>
          <EmptyTitle dark={isDark}>{t('rescues.progress.login_title')}</EmptyTitle>
          <EmptySubtitle dark={isDark}>
            {t('rescues.progress.login_message')}
          </EmptySubtitle>
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container dark={isDark}>
      <RescatesList>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#42a8a1']}
            />
          }
        >
          {rescatesEnProceso.length > 0 ? (
            rescatesEnProceso.map((rescate, index) => (
              <RescateCard key={rescate.id} dark={isDark}>
                <CardHeader>
                  <AnimalAvatar small dark={isDark}>
                    <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
                  </AnimalAvatar>

                  <CardContent>
                    <CardTitle dark={isDark}>
                      {t('rescues.progress.card_title', { index: index + 1 })}
                    </CardTitle>
                    <StatusChip estado="en_proceso" small>
                      <StatusText small>{t('rescues.progress.status')}</StatusText>
                    </StatusChip>
                  </CardContent>
                </CardHeader>

                <CardDescription dark={isDark}>
                  {rescate.descripcion?.length > 80
                    ? `${rescate.descripcion.substring(0, 80)}...`
                    : rescate.descripcion}
                </CardDescription>

                <InfoRow>
                  <InfoText dark={isDark}>
                    {t('rescues.progress.started')}:{' '}
                    {getTimeAgo(rescate.fechaAsignacion || rescate.fechaOriginal)}
                  </InfoText>
                </InfoRow>

                {rescate.creador ? (
                  <InfoRow>
                    <InfoText dark={isDark}>
                      {t('rescues.progress.reported_by')}: {rescate.creador}
                    </InfoText>
                  </InfoRow>
                ) : null}

                <InfoRow>
                  <InfoIcon>📞</InfoIcon>
                  <InfoText dark={isDark}>
                    {rescate?.contacto?.whatsapp || rescate?.contacto?.email
                      ? t('rescues.progress.has_contact')
                      : t('rescues.progress.no_contact')}
                  </InfoText>
                </InfoRow>

                {rescate.fotoProgreso ? (
                  <PhotoContainer dark={isDark}>
                    <PhotoPreview source={{ uri: rescate.fotoProgreso }} dark={isDark} />
                    <InfoRow>
                      <InfoIcon>📷</InfoIcon>
                      <InfoText dark={isDark}>
                        {t('rescues.progress.photo_added')}: {getTimeAgo(rescate.fechaFoto)}
                      </InfoText>
                    </InfoRow>
                  </PhotoContainer>
                ) : null}

                <ActionContainer>
                  <ActionButton
                    onPress={() => mostrarOpcionesFoto(rescate.id)}
                    disabled={uploadingPhoto === rescate.id}
                  >
                    <Ionicons
                      name={uploadingPhoto === rescate.id ? 'hourglass-outline' : 'camera-outline'}
                      size={16}
                      color="#ffffff"
                    />
                    <ActionButtonText>
                      {uploadingPhoto === rescate.id
                        ? t('rescues.progress.uploading')
                        : rescate.fotoProgreso
                        ? t('rescues.progress.change_photo')
                        : t('rescues.progress.add_photo')}
                    </ActionButtonText>
                  </ActionButton>

                  <FinalizarButton
                    onPress={() => finalizarRescate(rescate)}
                    hasPhoto={!!rescate.fotoProgreso}
                    dark={isDark}
                  >
                    <Ionicons name="checkmark-circle-outline" size={16} color="#ffffff" />
                    <FinalizarButtonText>
                      {t('rescues.progress.finish_rescue')}
                    </FinalizarButtonText>
                  </FinalizarButton>
                </ActionContainer>

                {uploadingPhoto === rescate.id ? (
                  <ProgressContainer dark={isDark}>
                    <ProgressText dark={isDark}>
                      {t('rescues.progress.uploading_progress', {
                        progress: uploadProgress[rescate.id] || 0,
                      })}
                    </ProgressText>
                  </ProgressContainer>
                ) : null}

                {!rescate.fotoProgreso ? (
                  <InfoRow
                    style={{
                      backgroundColor: isDark ? '#451a03' : '#fff7ed',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 8,
                    }}
                  >
                    <InfoText
                      dark={isDark}
                      style={{
                        color: isDark ? '#fdba74' : '#9a3412',
                        fontSize: 11,
                      }}
                    >
                      {t('rescues.progress.need_photo_warning')}
                    </InfoText>
                  </InfoRow>
                ) : null}
              </RescateCard>
            ))
          ) : (
            <EmptyState>
              <EmptyIcon>⏳</EmptyIcon>
              <EmptyTitle dark={isDark}>{t('rescues.progress.empty_title')}</EmptyTitle>
              <EmptySubtitle dark={isDark}>
                {t('rescues.progress.empty_subtitle')}
              </EmptySubtitle>
            </EmptyState>
          )}
        </ScrollView>
      </RescatesList>

      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={cerrarModalComentario}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.5)',
          }}
        >
          <View
            style={{
              backgroundColor: isDark ? '#111827' : 'white',
              borderRadius: 20,
              padding: 20,
              margin: 20,
              width: '90%',
              maxWidth: 400,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: isDark ? '#f9fafb' : '#333',
                  flex: 1,
                }}
              >
                {t('rescues.progress.final_comment_title')}
              </Text>

              <TouchableOpacity onPress={cerrarModalComentario}>
                <Ionicons name="close" size={24} color={isDark ? '#cbd5e1' : '#666'} />
              </TouchableOpacity>
            </View>

            <Text
              style={{
                fontSize: 14,
                color: isDark ? '#94a3b8' : '#666',
                marginBottom: 15,
                lineHeight: 20,
              }}
            >
              {t('rescues.progress.final_comment_subtitle')}
            </Text>

            <TextInput
              style={{
                borderWidth: 1,
                borderColor: isDark ? '#334155' : '#ddd',
                borderRadius: 10,
                padding: 12,
                height: 100,
                textAlignVertical: 'top',
                fontSize: 16,
                marginBottom: 20,
                backgroundColor: isDark ? '#0f172a' : '#ffffff',
                color: isDark ? '#f8fafc' : '#111827',
              }}
              multiline
              numberOfLines={4}
              placeholder={t('rescues.progress.final_comment_placeholder')}
              placeholderTextColor={isDark ? '#94a3b8' : '#9ca3af'}
              value={comentarioInput}
              onChangeText={setComentarioInput}
              maxLength={200}
            />

            <Text
              style={{
                fontSize: 12,
                color: isDark ? '#94a3b8' : '#999',
                textAlign: 'right',
                marginBottom: 20,
              }}
            >
              {comentarioInput.length}/200
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity
                style={{
                  backgroundColor: isDark ? '#1f2937' : '#f1f1f1',
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderRadius: 10,
                  flex: 1,
                  marginRight: 10,
                }}
                onPress={cerrarModalComentario}
              >
                <Text
                  style={{
                    color: isDark ? '#e5e7eb' : '#666',
                    fontWeight: 'bold',
                    textAlign: 'center',
                  }}
                >
                  {t('common.cancel')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: '#42a8a1',
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderRadius: 10,
                  flex: 1,
                  marginLeft: 10,
                }}
                onPress={finalizarConComentario}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', textAlign: 'center' }}>
                  {t('rescues.progress.finish_button')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Container>
  );
};

export default RescatesEnProcesoTab;