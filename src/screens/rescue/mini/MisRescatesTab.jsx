import React, { useEffect, useState, useCallback } from 'react';
import {
  ScrollView,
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

const MisRescatesTab = ({ userProfile }) => {
  const [misRescates, setMisRescates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [rescateSeleccionado, setRescateSeleccionado] = useState(null);
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    reportados: 0,
    ayudados: 0,
    finalizados: 0,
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

    const totalMinutos = Math.max(
      1,
      Math.floor((rescate.fechaFinalizacion - inicio) / (1000 * 60))
    );
    const horas = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;

    return {
      totalMinutos,
      texto: horas > 0 ? `${horas}h ${minutos}min` : `${minutos} min`,
    };
  }, []);

  useEffect(() => {
    if (!userProfile?.id) {
      setMisRescates([]);
      setLoading(false);
      return;
    }

    const rescatesRef = ref(db, 'rescates');

    const unsubscribe = onValue(
      rescatesRef,
      (snapshot) => {
        const data = snapshot.val();

        if (!data) {
          setMisRescates([]);
          setEstadisticas({ total: 0, reportados: 0, ayudados: 0, finalizados: 0 });
          setLoading(false);
          setRefreshing(false);
          return;
        }

        const lista = [];
        let reportados = 0;
        let ayudados = 0;
        let finalizados = 0;

        Object.entries(data).forEach(([id, rescate]) => {
          const esCreador = rescate.creadorId === userProfile.id;
          const esAyudante = rescate.ayudanteId === userProfile.id;

          if (esCreador || esAyudante) {
            const item = {
              id,
              ...rescate,
              tipoParticipacion: esAyudante ? 'rescatista' : 'reportador',
            };

            lista.push(item);

            if (esCreador) reportados += 1;
            if (esAyudante) ayudados += 1;
            if (rescate.estado === 'finalizado' || rescate.estado === 'resuelto') {
              finalizados += 1;
            }
          }
        });

        lista.sort((a, b) => {
          const fa = a.fechaFinalizacion || a.fechaAsignacion || a.fecha || 0;
          const fb = b.fechaFinalizacion || b.fechaAsignacion || b.fecha || 0;
          return fb - fa;
        });

        setMisRescates(lista);
        setEstadisticas({
          total: lista.length,
          reportados,
          ayudados,
          finalizados,
        });
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error mis rescates:', error);
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, [userProfile, calcularDuracionRescate]);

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

  const compartirMiRescate = async (rescate) => {
    try {
      const duracion = calcularDuracionRescate(rescate);

      const mensaje = `${
        rescate.tipoParticipacion === 'rescatista' ? '🚀 YO AYUDÉ EN UN RESCATE' : '📝 YO REPORTÉ UN RESCATE'
      } EN ANIMA

${rescate.descripcion}
${duracion ? `⏱️ ${duracion.texto}` : ''}
${rescate.comentarioFinal ? `💬 ${rescate.comentarioFinal}` : ''}

🐾 Cada acción ayuda`;

      await Share.share({
        title: 'Mi rescate',
        message: mensaje,
      });
    } catch (error) {
      console.log('No se pudo compartir');
    }
  };

  if (loading) {
    return (
      <Container>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: '#4b5563', fontWeight: '500' }}>
            Cargando mis rescates...
          </Text>
        </View>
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
            Para ver tu historial de rescates necesitas entrar con tu cuenta.
          </EmptySubtitle>
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container>
      {misRescates.length > 0 ? (
        <StatsContainer>
          <StatItem>
            <StatNumber>{estadisticas.total}</StatNumber>
            <StatLabel>Total</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.ayudados}</StatNumber>
            <StatLabel>Ayudé</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.reportados}</StatNumber>
            <StatLabel>Reporté</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.finalizados}</StatNumber>
            <StatLabel>Finalizados</StatLabel>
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
          {misRescates.length > 0 ? (
            misRescates.map((rescate, index) => (
              <RescateCard key={rescate.id} onPress={() => abrirModalDetalles(rescate)}>
                <CardHeader>
                  <AnimalAvatar small>
                    <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
                  </AnimalAvatar>

                  <CardContent>
                    <CardTitle>
                      {rescate.tipoParticipacion === 'rescatista' ? '🚀' : '📝'} #{index + 1}
                    </CardTitle>

                    <StatusChip estado={rescate.estado} small>
                      <StatusText small>
                        {rescate.estado === 'finalizado'
                          ? 'Completado'
                          : rescate.estado === 'en_proceso'
                          ? 'En proceso'
                          : rescate.estado === 'pendiente'
                          ? 'Pendiente'
                          : rescate.estado}
                      </StatusText>
                    </StatusChip>
                  </CardContent>
                </CardHeader>

                <CardDescription>
                  {rescate.descripcion?.length > 100
                    ? `${rescate.descripcion.substring(0, 100)}...`
                    : rescate.descripcion}
                </CardDescription>

                <InfoRow>
                  <InfoIcon>{rescate.tipoParticipacion === 'rescatista' ? '🚀' : '📝'}</InfoIcon>
                  <InfoText>
                    {rescate.tipoParticipacion === 'rescatista'
                      ? 'Yo ayudé en este rescate'
                      : 'Yo reporté este caso'}
                  </InfoText>
                </InfoRow>

                <InfoRow>
                  <InfoIcon>🕒</InfoIcon>
                  <InfoText>
                    {getTimeAgo(
                      rescate.fechaFinalizacion ||
                        rescate.fechaAsignacion ||
                        rescate.fecha
                    )}
                  </InfoText>
                </InfoRow>

                {calcularDuracionRescate(rescate) ? (
                  <InfoRow>
                    <InfoIcon>⏱️</InfoIcon>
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
                      Ver
                    </Text>
                  </TouchableOpacity>
                </View>
              </RescateCard>
            ))
          ) : (
            <EmptyState>
              <EmptyIcon>📋</EmptyIcon>
              <EmptyTitle>No tienes rescates todavía</EmptyTitle>
              <EmptySubtitle>
                Cuando reportes o ayudes en rescates, aparecerán aquí.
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
                Mi rescate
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
                    Participación
                  </Text>

                  <View style={{ backgroundColor: '#f8fafc', padding: 12, borderRadius: 8 }}>
                    <Text style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>
                      {rescateSeleccionado.tipoParticipacion === 'rescatista'
                        ? '🚀 Yo ayudé en este rescate'
                        : '📝 Yo reporté este rescate'}
                    </Text>
                    <Text style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>
                      Estado: {rescateSeleccionado.estado}
                    </Text>
                    <Text style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>
                      Reportado por: {rescateSeleccionado.creador || 'Usuario anónimo'}
                    </Text>
                    {rescateSeleccionado.ayudante ? (
                      <Text style={{ fontSize: 13, color: '#4b5563', marginBottom: 6 }}>
                        Rescatista: {rescateSeleccionado.ayudante}
                      </Text>
                    ) : null}
                    {calcularDuracionRescate(rescateSeleccionado) ? (
                      <Text style={{ fontSize: 13, color: '#42a8a1', fontWeight: '600' }}>
                        ⏱️ Duración: {calcularDuracionRescate(rescateSeleccionado).texto}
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
                      Foto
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
                  compartirMiRescate(rescateSeleccionado);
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

export default MisRescatesTab;