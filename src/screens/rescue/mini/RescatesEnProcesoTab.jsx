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
import { db } from '../../../config/firebaseConfig';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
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
    if (desc.includes('perro') || desc.includes('cachorro')) return '🐕';
    if (desc.includes('gato') || desc.includes('gatito')) return '🐱';
    if (desc.includes('ave') || desc.includes('pájaro')) return '🐦';
    return '🐾';
  }, []);

  const getTimeAgo = useCallback((fecha) => {
    if (!fecha) return 'Fecha no disponible';
    const then = new Date(fecha);
    if (Number.isNaN(then.getTime())) return 'Fecha no válida';

    const diffInMinutes = Math.floor((Date.now() - then.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Hace un momento';
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;
    if (diffInMinutes < 1440) return `Hace ${Math.floor(diffInMinutes / 60)} h`;

    const diffInDays = Math.floor(diffInMinutes / 1440);
    if (diffInDays === 1) return 'Hace 1 día';
    if (diffInDays < 7) return `Hace ${diffInDays} días`;
    return `Hace ${Math.floor(diffInDays / 7)} semanas`;
  }, []);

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
        throw new Error(data?.error?.message || 'No se pudo subir la imagen');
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
    if (!ok) Alert.alert('Se necesita permiso para usar la cámara');
    return ok;
  };

  const solicitarPermisosGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const ok = status === 'granted';
    setGalleryPermission(ok);
    if (!ok) Alert.alert('Se necesita permiso para abrir la galería');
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

      Alert.alert('Foto guardada', 'La foto del rescate se guardó correctamente.');
    } catch (error) {
      console.error('Error guardando foto:', error);
      Alert.alert('Error', error?.message || 'No se pudo subir la foto.');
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
    Alert.alert('Foto del rescate', 'Elige una opción', [
      { text: 'Tomar foto', onPress: () => tomarFoto(rescateId) },
      { text: 'Seleccionar de galería', onPress: () => seleccionarFoto(rescateId) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const abrirModalComentario = (rescate) => {
    setRescateActual(rescate);
    setComentarioInput('');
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

      if (comentario?.trim()) payload.comentarioFinal = comentario.trim();

      await update(ref(db, `rescates/${rescate.id}`), payload);

      const textoContacto = rescate?.contacto?.tieneContacto
        ? '\n\nSi la persona dejó contacto, sería bueno avisarle que el caso ya fue atendido.'
        : '';

      Alert.alert(
        'Rescate finalizado',
        `Muy bien, el rescate quedó cerrado correctamente.${textoContacto}`
      );
    } catch (error) {
      console.error('Error finalizando rescate:', error);
      Alert.alert('Error', 'No se pudo finalizar el rescate.');
    }
  };

  const finalizarRescate = (rescate) => {
    if (!rescate?.fotoProgreso) {
      Alert.alert(
        'Foto requerida',
        'Antes de finalizar, sube una foto para dejar evidencia del rescate.',
        [
          { text: 'Agregar foto', onPress: () => mostrarOpcionesFoto(rescate.id) },
          { text: 'Cancelar', style: 'cancel' },
        ]
      );
      return;
    }

    Alert.alert('Finalizar rescate', '¿Quieres cerrar este rescate?', [
      { text: 'Sin comentario', onPress: () => completarRescate(rescate, null) },
      { text: 'Agregar comentario', onPress: () => abrirModalComentario(rescate) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const finalizarConComentario = () => {
    if (!rescateActual) return;
    completarRescate(rescateActual, comentarioInput);
    cerrarModalComentario();
  };

  if (loading) {
    return (
      <Container>
        <LoadingContainer>
          <LoadingText>Cargando rescates en proceso...</LoadingText>
        </LoadingContainer>
      </Container>
    );
  }

  if (!userProfile?.id) {
    return (
      <Container>
        <EmptyState>
          <EmptyIcon>🔐</EmptyIcon>
          <EmptyTitle>Inicia sesión</EmptyTitle>
          <EmptySubtitle>
            Para ver tus rescates en proceso necesitas entrar con tu cuenta.
          </EmptySubtitle>
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container>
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
              <RescateCard key={rescate.id}>
                <CardHeader>
                  <AnimalAvatar small>
                    <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
                  </AnimalAvatar>

                  <CardContent>
                    <CardTitle>Rescate #{index + 1}</CardTitle>
                    <StatusChip estado="en_proceso" small>
                      <StatusText small>En proceso</StatusText>
                    </StatusChip>
                  </CardContent>
                </CardHeader>

                <CardDescription>
                  {rescate.descripcion?.length > 80
                    ? `${rescate.descripcion.substring(0, 80)}...`
                    : rescate.descripcion}
                </CardDescription>

                <InfoRow>
                  <InfoText>
                    Iniciado: {getTimeAgo(rescate.fechaAsignacion || rescate.fechaOriginal)}
                  </InfoText>
                </InfoRow>

                {rescate.creador ? (
                  <InfoRow>
                    <InfoText>Reportado por: {rescate.creador}</InfoText>
                  </InfoRow>
                ) : null}

                <InfoRow>
                  <InfoIcon>📞</InfoIcon>
                  <InfoText>
                    {rescate?.contacto?.whatsapp || rescate?.contacto?.email
                      ? 'Si tiene contacto disponible'
                      : 'No dejó contacto directo'}
                  </InfoText>
                </InfoRow>

                {rescate.fotoProgreso ? (
                  <PhotoContainer>
                    <PhotoPreview source={{ uri: rescate.fotoProgreso }} />
                    <InfoRow>
                      <InfoIcon>📷</InfoIcon>
                      <InfoText>Foto agregada: {getTimeAgo(rescate.fechaFoto)}</InfoText>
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
                        ? 'Subiendo...'
                        : rescate.fotoProgreso
                        ? 'Cambiar foto'
                        : 'Agregar foto'}
                    </ActionButtonText>
                  </ActionButton>

                  <FinalizarButton
                    onPress={() => finalizarRescate(rescate)}
                    hasPhoto={!!rescate.fotoProgreso}
                  >
                    <Ionicons name="checkmark-circle-outline" size={16} color="#ffffff" />
                    <FinalizarButtonText>Finalizar rescate</FinalizarButtonText>
                  </FinalizarButton>
                </ActionContainer>

                {uploadingPhoto === rescate.id ? (
                  <ProgressContainer>
                    <ProgressText>
                      Subiendo foto... {uploadProgress[rescate.id] || 0}%
                    </ProgressText>
                  </ProgressContainer>
                ) : null}

                {!rescate.fotoProgreso ? (
                  <InfoRow
                    style={{
                      backgroundColor: '#fff7ed',
                      padding: 8,
                      borderRadius: 8,
                      marginTop: 8,
                    }}
                  >
                    <InfoText style={{ color: '#9a3412', fontSize: 11 }}>
                      Necesitas una foto para finalizar este rescate
                    </InfoText>
                  </InfoRow>
                ) : null}
              </RescateCard>
            ))
          ) : (
            <EmptyState>
              <EmptyIcon>⏳</EmptyIcon>
              <EmptyTitle>No tienes rescates en proceso</EmptyTitle>
              <EmptySubtitle>
                Aquí aparecerán los rescates que aceptaste y todavía no cerraste.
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
              backgroundColor: 'white',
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
                  color: '#333',
                  flex: 1,
                }}
              >
                Comentario final
              </Text>
              <TouchableOpacity onPress={cerrarModalComentario}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 14, color: '#666', marginBottom: 15, lineHeight: 20 }}>
              Esto es opcional. Puedes contar brevemente cómo terminó el rescate.
            </Text>

            <TextInput
              style={{
                borderWidth: 1,
                borderColor: '#ddd',
                borderRadius: 10,
                padding: 12,
                height: 100,
                textAlignVertical: 'top',
                fontSize: 16,
                marginBottom: 20,
              }}
              multiline
              numberOfLines={4}
              placeholder="Ej: El perrito ya está seguro y recibió atención..."
              value={comentarioInput}
              onChangeText={setComentarioInput}
              maxLength={200}
            />

            <Text
              style={{
                fontSize: 12,
                color: '#999',
                textAlign: 'right',
                marginBottom: 20,
              }}
            >
              {comentarioInput.length}/200
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity
                style={{
                  backgroundColor: '#f1f1f1',
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderRadius: 10,
                  flex: 1,
                  marginRight: 10,
                }}
                onPress={cerrarModalComentario}
              >
                <Text style={{ color: '#666', fontWeight: 'bold', textAlign: 'center' }}>
                  Cancelar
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
                  Finalizar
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