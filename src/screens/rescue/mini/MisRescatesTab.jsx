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
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';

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
  }, [userProfile]);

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
        rescate.tipoParticipacion === 'rescatista'
          ? t('rescues.mine.share_helper_title')
          : t('rescues.mine.share_reporter_title')
      }

${rescate.descripcion}
${duracion ? `⏱️ ${t('rescues.mine.duration')}: ${duracion.texto}` : ''}
${rescate.comentarioFinal ? `💬 ${rescate.comentarioFinal}` : ''}

🐾 ${t('rescues.mine.share_footer')}`;

      await Share.share({
        title: t('rescues.mine.share_modal_title'),
        message: mensaje,
      });
    } catch (error) {
      console.log('No se pudo compartir');
    }
  };

  if (loading) {
    return (
      <Container dark={isDark}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: isDark ? '#cbd5e1' : '#4b5563', fontWeight: '500' }}>
            {t('rescues.mine.loading')}
          </Text>
        </View>
      </Container>
    );
  }

  if (!userProfile?.id) {
    return (
      <Container dark={isDark}>
        <EmptyState>
          <EmptyIcon>🔐</EmptyIcon>
          <EmptyTitle dark={isDark}>{t('rescues.mine.login_title')}</EmptyTitle>
          <EmptySubtitle dark={isDark}>
            {t('rescues.mine.login_message')}
          </EmptySubtitle>
        </EmptyState>
      </Container>
    );
  }

  return (
    <Container dark={isDark}>
      {misRescates.length > 0 ? (
        <StatsContainer dark={isDark}>
          <StatItem>
            <StatNumber>{estadisticas.total}</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.mine.stats.total')}</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.ayudados}</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.mine.stats.helped')}</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.reportados}</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.mine.stats.reported')}</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.finalizados}</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.mine.stats.finished')}</StatLabel>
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
            misRescates.map((rescate, index) => {
              const duracion = calcularDuracionRescate(rescate);

              return (
                <RescateCard key={rescate.id} onPress={() => abrirModalDetalles(rescate)} dark={isDark}>
                  <CardHeader>
                    <AnimalAvatar small dark={isDark}>
                      <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
                    </AnimalAvatar>

                    <CardContent>
                      <CardTitle dark={isDark}>
                        {rescate.tipoParticipacion === 'rescatista' ? '🚀' : '📝'} #{index + 1}
                      </CardTitle>

                      <StatusChip estado={rescate.estado} small>
                        <StatusText small>
                          {rescate.estado === 'finalizado'
                            ? t('rescues.mine.status_completed')
                            : rescate.estado === 'en_proceso'
                            ? t('rescues.mine.status_in_progress')
                            : rescate.estado === 'pendiente'
                            ? t('rescues.mine.status_pending')
                            : rescate.estado}
                        </StatusText>
                      </StatusChip>
                    </CardContent>
                  </CardHeader>

                  <CardDescription dark={isDark}>
                    {rescate.descripcion?.length > 100
                      ? `${rescate.descripcion.substring(0, 100)}...`
                      : rescate.descripcion}
                  </CardDescription>

                  <InfoRow>
                    <InfoIcon>{rescate.tipoParticipacion === 'rescatista' ? '🚀' : '📝'}</InfoIcon>
                    <InfoText dark={isDark}>
                      {rescate.tipoParticipacion === 'rescatista'
                        ? t('rescues.mine.i_helped')
                        : t('rescues.mine.i_reported')}
                    </InfoText>
                  </InfoRow>

                  <InfoRow>
                    <InfoIcon>🕒</InfoIcon>
                    <InfoText dark={isDark}>
                      {getTimeAgo(
                        rescate.fechaFinalizacion || rescate.fechaAsignacion || rescate.fecha
                      )}
                    </InfoText>
                  </InfoRow>

                  {duracion ? (
                    <InfoRow>
                      <InfoIcon>⏱️</InfoIcon>
                      <InfoText dark={isDark}>
                        <DurationText>
                          {t('rescues.mine.duration')}: {duracion.texto}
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
                      borderTopColor: isDark ? '#334155' : '#f3f4f6',
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {rescate.fotoProgreso ? (
                        <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 8 }}>
                          <Text style={{ color: isDark ? '#e5e7eb' : 'black', fontSize: 10, fontWeight: '600' }}>
                            📷 {t('rescues.mine.photo_tag')}
                          </Text>
                        </View>
                      ) : null}

                      {rescate.comentarioFinal ? (
                        <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                          <Text style={{ color: isDark ? '#e5e7eb' : 'black', fontSize: 10, fontWeight: '600' }}>
                            💬 {t('rescues.mine.comment_tag')}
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
                        {t('rescues.mine.view_button')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </RescateCard>
              );
            })
          ) : (
            <EmptyState>
              <EmptyIcon>📋</EmptyIcon>
              <EmptyTitle dark={isDark}>{t('rescues.mine.empty_title')}</EmptyTitle>
              <EmptySubtitle dark={isDark}>
                {t('rescues.mine.empty_subtitle')}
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
              backgroundColor: isDark ? '#111827' : 'white',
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
                borderBottomColor: isDark ? '#334155' : '#f3f4f6',
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: isDark ? '#f9fafb' : '#1f2937',
                  flex: 1,
                }}
              >
                {t('rescues.mine.modal_title')}
              </Text>
              <TouchableOpacity onPress={cerrarModal}>
                <Ionicons name="close" size={24} color={isDark ? '#cbd5e1' : '#666'} />
              </TouchableOpacity>
            </View>

            {rescateSeleccionado ? (
              <ScrollView style={{ maxHeight: 400 }}>
                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: isDark ? '#f9fafb' : '#1f2937',
                      marginBottom: 8,
                    }}
                  >
                    {t('rescues.mine.description')}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: isDark ? '#cbd5e1' : '#4b5563',
                      lineHeight: 20,
                      backgroundColor: isDark ? '#0f172a' : '#f8fafc',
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
                      color: isDark ? '#f9fafb' : '#1f2937',
                      marginBottom: 12,
                    }}
                  >
                    {t('rescues.mine.participation')}
                  </Text>

                  <View
                    style={{
                      backgroundColor: isDark ? '#0f172a' : '#f8fafc',
                      padding: 12,
                      borderRadius: 8,
                    }}
                  >
                    <Text style={{ fontSize: 13, color: isDark ? '#cbd5e1' : '#4b5563', marginBottom: 6 }}>
                      {rescateSeleccionado.tipoParticipacion === 'rescatista'
                        ? t('rescues.mine.i_helped')
                        : t('rescues.mine.i_reported')}
                    </Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#cbd5e1' : '#4b5563', marginBottom: 6 }}>
                      {t('rescues.mine.state')}: {rescateSeleccionado.estado}
                    </Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#cbd5e1' : '#4b5563', marginBottom: 6 }}>
                      {t('rescues.mine.reported_by')}: {rescateSeleccionado.creador || t('rescues.mine.anonymous')}
                    </Text>
                    {rescateSeleccionado.ayudante ? (
                      <Text style={{ fontSize: 13, color: isDark ? '#cbd5e1' : '#4b5563', marginBottom: 6 }}>
                        {t('rescues.mine.rescuer')}: {rescateSeleccionado.ayudante}
                      </Text>
                    ) : null}
                    {calcularDuracionRescate(rescateSeleccionado) ? (
                      <Text style={{ fontSize: 13, color: '#42a8a1', fontWeight: '600' }}>
                        ⏱️ {t('rescues.mine.duration')}: {calcularDuracionRescate(rescateSeleccionado).texto}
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
                        color: isDark ? '#f9fafb' : '#1f2937',
                        marginBottom: 8,
                      }}
                    >
                      {t('rescues.mine.photo')}
                    </Text>
                    <Image
                      source={{ uri: rescateSeleccionado.fotoProgreso }}
                      style={{
                        width: '100%',
                        height: 200,
                        borderRadius: 12,
                        backgroundColor: isDark ? '#1f2937' : '#f3f4f6',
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
                        color: isDark ? '#f9fafb' : '#1f2937',
                        marginBottom: 8,
                      }}
                    >
                      {t('rescues.mine.final_comment')}
                    </Text>
                    <View
                      style={{
                        backgroundColor: isDark ? '#082f49' : '#f0f9ff',
                        padding: 12,
                        borderRadius: 8,
                        borderLeftWidth: 4,
                        borderLeftColor: '#42a8a1',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          color: isDark ? '#e0f2fe' : '#1f2937',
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
                borderTopColor: isDark ? '#334155' : '#f3f4f6',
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
                  {t('rescues.mine.share_button')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: isDark ? '#1f2937' : '#f1f5f9',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={cerrarModal}
              >
                <Text style={{ color: isDark ? '#e5e7eb' : '#64748b', fontWeight: 'bold' }}>
                  {t('common.close')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Container>
  );
};

export default MisRescatesTab;