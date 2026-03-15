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
  const { t } = useTranslation();
  const { settings } = useSettings();
  const isDark = settings.theme === 'dark';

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
    if (!fecha) return t('rescues.common.date_not_available');

    const dateObj = new Date(fecha);
    if (Number.isNaN(dateObj.getTime())) return t('rescues.common.invalid_date');

    const locale = settings.language === 'en' ? 'en-US' : 'es-ES';

    return dateObj.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [settings.language, t]);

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

      const mensaje = `${t('rescues.finished.share_title')}

${rescate.descripcion}

👤 ${t('rescues.finished.rescuer')}: ${rescate.ayudante || t('rescues.finished.volunteer')}
${duracion ? `⏱️ ${t('rescues.finished.duration')}: ${duracion.texto}` : ''}
${rescate.comentarioFinal ? `💬 ${rescate.comentarioFinal}` : ''}

🐾 ${t('rescues.finished.share_footer')}`;

      await Share.share({
        title: t('rescues.finished.share_modal_title'),
        message: mensaje,
      });
    } catch (error) {
      Alert.alert(t('common.error'), t('rescues.finished.share_error'));
    }
  };

  if (loading) {
    return (
      <Container dark={isDark}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: isDark ? '#cbd5e1' : '#4b5563', fontWeight: '500' }}>
            {t('rescues.finished.loading')}
          </Text>
        </View>
      </Container>
    );
  }

  return (
    <Container dark={isDark}>
      {rescatesFinalizados.length > 0 ? (
        <StatsContainer dark={isDark}>
          <StatItem>
            <StatNumber>{estadisticas.totalFinalizados}</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.finished.stats.successful')}</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.promedioTiempo}min</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.finished.stats.average')}</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.rescatesConFoto}</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.finished.stats.with_photo')}</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>{estadisticas.rescatesConComentario}</StatNumber>
            <StatLabel dark={isDark}>{t('rescues.finished.stats.with_comment')}</StatLabel>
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
            rescatesFinalizados.map((rescate, index) => {
              const duracion = calcularDuracionRescate(rescate);

              return (
                <RescateCard key={rescate.id} onPress={() => abrirModalDetalles(rescate)} dark={isDark}>
                  <CardHeader>
                    <AnimalAvatar small dark={isDark}>
                      <AnimalInitial small>{getAnimalInitial(rescate.descripcion)}</AnimalInitial>
                    </AnimalAvatar>

                    <CardContent>
                      <CardTitle dark={isDark}>
                        {t('rescues.finished.card_title', { index: index + 1 })}
                      </CardTitle>
                      <StatusChip estado="finalizado" small>
                        <StatusText small>{t('rescues.finished.status')}</StatusText>
                      </StatusChip>
                    </CardContent>
                  </CardHeader>

                  <CardDescription dark={isDark}>
                    {rescate.descripcion?.length > 100
                      ? `${rescate.descripcion.substring(0, 100)}...`
                      : rescate.descripcion}
                  </CardDescription>

                  <InfoRow>
                    <InfoText dark={isDark}>
                      {t('rescues.finished.finished_at')}: {getTimeAgo(rescate.fechaFinalizacion)}
                    </InfoText>
                  </InfoRow>

                  <InfoRow>
                    <InfoText dark={isDark}>
                      {t('rescues.finished.rescuer')}:{' '}
                      {rescate.ayudante || t('rescues.finished.volunteer')}
                    </InfoText>
                  </InfoRow>

                  {duracion ? (
                    <InfoRow>
                      <InfoText dark={isDark}>
                        <DurationText>
                          {t('rescues.finished.duration')}: {duracion.texto}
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
                            📷 {t('rescues.finished.photo_tag')}
                          </Text>
                        </View>
                      ) : null}

                      {rescate.comentarioFinal ? (
                        <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                          <Text style={{ color: isDark ? '#e5e7eb' : 'black', fontSize: 10, fontWeight: '600' }}>
                            💬 {t('rescues.finished.comment_tag')}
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
                        {t('rescues.finished.details_button')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </RescateCard>
              );
            })
          ) : (
            <EmptyState>
              <EmptyIcon>📋</EmptyIcon>
              <EmptyTitle dark={isDark}>{t('rescues.finished.empty_title')}</EmptyTitle>
              <EmptySubtitle dark={isDark}>
                {t('rescues.finished.empty_subtitle')}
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
                {t('rescues.finished.modal_title')}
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
                    {t('rescues.finished.description')}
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
                    {t('rescues.finished.information')}
                  </Text>

                  <View
                    style={{
                      backgroundColor: isDark ? '#0f172a' : '#f8fafc',
                      padding: 12,
                      borderRadius: 8,
                    }}
                  >
                    <Text style={{ fontSize: 13, color: isDark ? '#cbd5e1' : '#4b5563', marginBottom: 6 }}>
                      {t('rescues.finished.rescuer')}:{' '}
                      {rescateSeleccionado.ayudante || t('rescues.finished.volunteer')}
                    </Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#cbd5e1' : '#4b5563', marginBottom: 6 }}>
                      {t('rescues.finished.reported_by')}:{' '}
                      {rescateSeleccionado.creador || t('rescues.finished.anonymous')}
                    </Text>
                    <Text style={{ fontSize: 13, color: isDark ? '#cbd5e1' : '#4b5563', marginBottom: 6 }}>
                      {t('rescues.finished.finished_date')}:{' '}
                      {formatearFecha(rescateSeleccionado.fechaFinalizacion)}
                    </Text>

                    {calcularDuracionRescate(rescateSeleccionado) ? (
                      <Text style={{ fontSize: 13, color: '#42a8a1', fontWeight: '600' }}>
                        {t('rescues.finished.duration')}:{' '}
                        {calcularDuracionRescate(rescateSeleccionado).texto}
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
                      {t('rescues.finished.photo')}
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
                      {t('rescues.finished.final_comment')}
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
                  compartirRescate(rescateSeleccionado);
                  cerrarModal();
                }}
              >
                <Ionicons name="share-outline" size={16} color="white" />
                <Text style={{ color: 'white', fontWeight: 'bold', marginLeft: 6 }}>
                  {t('rescues.finished.share_button')}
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

export default RescatesFinalizadosTab;