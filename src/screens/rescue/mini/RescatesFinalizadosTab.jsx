import React, { useEffect, useState, useCallback } from 'react';
import {
  ScrollView,
  Alert,
  RefreshControl,
  Share,
  Modal,
  View,
  Text,
  TouchableOpacity,
  Image,
} from 'react-native';
import { ref, onValue } from 'firebase/database';
import { db } from '../../../config/firebaseConfig';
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
  EmptyState,
  EmptyIcon,
  EmptyTitle,
  EmptySubtitle,
  StatsContainer,
  StatItem,
  StatNumber,
  StatLabel,
  DurationText,
} from '../../../styles/RescatesStyles';

const RescatesFinalizadosTab = () => {
  const [rescatesFinalizados, setRescatesFinalizados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [rescateSeleccionado, setRescateSeleccionado] = useState(null);
  const [estadisticas, setEstadisticas] = useState({
    totalFinalizados: 0,
    promedioTiempo: 0,
    rescatesConFoto: 0,
    rescatesConComentario: 0,
  });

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

  const calcularDuracionRescate = useCallback((rescate) => {
    if (!rescate?.fechaFinalizacion) return null;

    const inicio = rescate.fechaAsignacion || rescate.fecha;
    if (!inicio) return null;

    const duracionMs = rescate.fechaFinalizacion - inicio;
    const totalMinutos = Math.max(1, Math.floor(duracionMs / (1000 * 60)));
    const horas = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;

    return {
      totalMinutos,
      texto: horas > 0 ? `${horas}h ${minutos}min` : `${minutos} min`,
    };
  }, []);

  const formatearFecha = useCallback((fecha) => {
    if (!fecha) return 'Fecha no disponible';
    const dateObj = new Date(fecha);
    if (Number.isNaN(dateObj.getTime())) return 'Fecha no válida';

    return dateObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, []);

  useEffect(() => {
    const rescatesRef = ref(db, 'rescates');

    const unsubscribe = onValue(
      rescatesRef,
      (snapshot) => {
        const data = snapshot.val();

        if (!data) {
          setRescatesFinalizados([]);
          setEstadisticas({
            totalFinalizados: 0,
            promedioTiempo: 0,
            rescatesConFoto: 0,
            rescatesConComentario: 0,
          });
          setLoading(false);
          setRefreshing(false);
          return;
        }

        const lista = [];
        let totalTiempo = 0;
        let conTiempo = 0;
        let conFoto = 0;
        let conComentario = 0;

        Object.entries(data).forEach(([id, rescate]) => {
          if (rescate.estado === 'finalizado' || rescate.estado === 'resuelto') {
            const item = { id, ...rescate };
            lista.push(item);

            const duracion = calcularDuracionRescate(item);
            if (duracion) {
              totalTiempo += duracion.totalMinutos;
              conTiempo += 1;
            }

            if (item.fotoProgreso) conFoto += 1;
            if (item.comentarioFinal) conComentario += 1;
          }
        });

        lista.sort((a, b) => (b.fechaFinalizacion || 0) - (a.fechaFinalizacion || 0));

        setRescatesFinalizados(lista);
        setEstadisticas({
          totalFinalizados: lista.length,
          promedioTiempo: conTiempo ? Math.floor(totalTiempo / conTiempo) : 0,
          rescatesConFoto: conFoto,
          rescatesConComentario: conComentario,
        });
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error rescates finalizados:', error);
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, [calcularDuracionRescate]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
  }, []);

  const abrirModalDetalles = useCallback((rescate) => {
    setRescateSeleccionado(rescate);
    setModalVisible(true);
  }, []);

  const cerrarModal = () => {
    setModalVisible(false);
    setRescateSeleccionado(null);
  };

  const compartirRescate = async (rescate) => {
    try {
      const duracion = calcularDuracionRescate(rescate);

      const mensaje = `RESCATE EXITOSO EN ANIMA

${rescate.descripcion}

👤 Rescatista: ${rescate.ayudante || 'Voluntario'}
${duracion ? `⏱️ Tiempo: ${duracion.texto}` : ''}
${rescate.comentarioFinal ? `💬 ${rescate.comentarioFinal}` : ''}

🐾 Gracias por ayudar`;

      await Share.share({
        title: 'Rescate exitoso',
        message: mensaje,
      });
    } catch (error) {
      Alert.alert('No se pudo compartir');
    }
  };

  if (loading) {
    return (
      <Container>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: '#4b5563', fontWeight: '500' }}>
            Cargando rescates finalizados...
          </Text>
        </View>
      </Container>
    );
  }

  return (
    <Container>
      {rescatesFinalizados.length > 0 ? (
        <StatsContainer>
          <StatItem>
            <StatNumber>{estadisticas.totalFinalizados}</StatNumber>
            <StatLabel>Exitosos</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.promedioTiempo}min</StatNumber>
            <StatLabel>Promedio</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.rescatesConFoto}</StatNumber>
            <StatLabel>Con foto</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.rescatesConComentario}</StatNumber>
            <StatLabel>Con comentario</StatLabel>
          </StatItem>
        </StatsContainer>
      ) : null}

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
          {rescatesFinalizados.length > 0 ? (
            rescatesFinalizados.map((rescate, index) => (
              <RescateCard key={rescate.id} onPress={() => abrirModalDetalles(rescate)} finalizado>
                <CardHeader>
                  <AnimalAvatar small>
                    <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
                  </AnimalAvatar>

                  <CardContent>
                    <CardTitle>Rescate #{index + 1}</CardTitle>
                    <StatusChip estado="finalizado" small>
                      <StatusText small>Finalizado</StatusText>
                    </StatusChip>
                  </CardContent>
                </CardHeader>

                <CardDescription>
                  {rescate.descripcion?.length > 100
                    ? `${rescate.descripcion.substring(0, 100)}...`
                    : rescate.descripcion}
                </CardDescription>

                <InfoRow>
                  <InfoText>Finalizado: {getTimeAgo(rescate.fechaFinalizacion)}</InfoText>
                </InfoRow>

                <InfoRow>
                  <InfoText>Rescatista: {rescate.ayudante || 'Voluntario'}</InfoText>
                </InfoRow>

                {calcularDuracionRescate(rescate) ? (
                  <InfoRow>
                    <InfoText>
                      <DurationText>
                        Duración: {calcularDuracionRescate(rescate).texto}
                      </DurationText>
                    </InfoText>
                  </InfoRow>
                ) : null}

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 12,
                    paddingTop: 12,
                    borderTopWidth: 1,
                    borderTopColor: '#f3f4f6',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {rescate.fotoProgreso ? (
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 12,
                          marginRight: 8,
                        }}
                      >
                        <Text style={{ color: 'black', fontSize: 10, fontWeight: '600' }}>
                          📷 Foto
                        </Text>
                      </View>
                    ) : null}

                    {rescate.comentarioFinal ? (
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          borderRadius: 12,
                        }}
                      >
                        <Text style={{ color: 'black', fontSize: 10, fontWeight: '600' }}>
                          💬 Comentario
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <TouchableOpacity
                    style={{
                      backgroundColor: '#42a8a1',
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                    onPress={() => abrirModalDetalles(rescate)}
                  >
                    <Ionicons name="eye-outline" size={14} color="white" />
                    <Text
                      style={{
                        color: 'white',
                        fontSize: 12,
                        fontWeight: '600',
                        marginLeft: 4,
                      }}
                    >
                      Detalles
                    </Text>
                  </TouchableOpacity>
                </View>
              </RescateCard>
            ))
          ) : (
            <EmptyState>
              <EmptyIcon>📋</EmptyIcon>
              <EmptyTitle>Aún no hay rescates finalizados</EmptyTitle>
              <EmptySubtitle>
                Cuando se vayan cerrando casos, aparecerán aquí.
              </EmptySubtitle>
            </EmptyState>
          )}
        </ScrollView>
      </RescatesList>

      <Modal visible={modalVisible} transparent onRequestClose={cerrarModal}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: 'white',
              borderRadius: 20,
              padding: 24,
              width: '100%',
              maxWidth: 400,
              maxHeight: '90%',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
                paddingBottom: 16,
                borderBottomWidth: 1,
                borderBottomColor: '#f3f4f6',
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: '#1f2937',
                  flex: 1,
                }}
              >
                Detalles del rescate
              </Text>
              <TouchableOpacity onPress={cerrarModal}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {rescateSeleccionado ? (
              <ScrollView style={{ maxHeight: 400 }}>
                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1f2937',
                      marginBottom: 8,
                    }}
                  >
                    Descripción
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: '#4b5563',
                      lineHeight: 20,
                      backgroundColor: '#f8fafc',
                      padding: 12,
                      borderRadius: 8,
                    }}
                  >
                    {rescateSeleccionado.descripcion}
                  </Text>
                </View>

                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1f2937',
                      marginBottom: 12,
                    }}
                  >
                    Información
                  </Text>

                  <View style={{ backgroundColor: '#f8fafc', padding: 12, borderRadius: 8 }}>
                    <Text style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>
                      Rescatista: {rescateSeleccionado.ayudante || 'Voluntario'}
                    </Text>
                    <Text style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>
                      Reportado por: {rescateSeleccionado.creador || 'Usuario anónimo'}
                    </Text>
                    <Text style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>
                      Finalizado: {formatearFecha(rescateSeleccionado.fechaFinalizacion)}
                    </Text>
                    {calcularDuracionRescate(rescateSeleccionado) ? (
                      <Text style={{ fontSize: 13, color: '#42a8a1', fontWeight: '600' }}>
                        Duración: {calcularDuracionRescate(rescateSeleccionado).texto}
                      </Text>
                    ) : null}
                  </View>
                </View>

                {rescateSeleccionado.fotoProgreso ? (
                  <View style={{ marginBottom: 20 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#1f2937',
                        marginBottom: 8,
                      }}
                    >
                      Foto del rescate
                    </Text>
                    <Image
                      source={{ uri: rescateSeleccionado.fotoProgreso }}
                      style={{
                        width: '100%',
                        height: 200,
                        borderRadius: 12,
                        backgroundColor: '#f3f4f6',
                      }}
                      resizeMode="cover"
                    />
                  </View>
                ) : null}

                {rescateSeleccionado.comentarioFinal ? (
                  <View style={{ marginBottom: 20 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#1f2937',
                        marginBottom: 8,
                      }}
                    >
                      Comentario final
                    </Text>
                    <View
                      style={{
                        backgroundColor: '#f0f9ff',
                        padding: 12,
                        borderRadius: 8,
                        borderLeftWidth: 4,
                        borderLeftColor: '#42a8a1',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          color: '#1f2937',
                          fontStyle: 'italic',
                          lineHeight: 20,
                        }}
                      >
                        "{rescateSeleccionado.comentarioFinal}"
                      </Text>
                    </View>
                  </View>
                ) : null}
              </ScrollView>
            ) : null}

            <View
              style={{
                flexDirection: 'row',
                gap: 12,
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: '#f3f4f6',
              }}
            >
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: '#10b981',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={() => {
                  compartirRescate(rescateSeleccionado);
                  cerrarModal();
                }}
              >
                <Ionicons name="share-outline" size={16} color="white" />
                <Text style={{ color: 'white', fontWeight: 'bold', marginLeft: 6 }}>
                  Compartir
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: '#f1f5f9',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={cerrarModal}
              >
                <Text style={{ color: '#64748b', fontWeight: 'bold' }}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Container>
  );
};

export default RescatesFinalizadosTab;