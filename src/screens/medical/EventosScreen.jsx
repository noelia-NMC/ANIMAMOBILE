import React, { useState, useEffect, useCallback, Fragment } from 'react';
import { Alert, Modal, ActivityIndicator, Text } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useTranslation } from 'react-i18next';

import { getEventos, createEvento, deleteEvento } from '../../services/eventosService';
import { getMisPerfiles } from '../../services/perfilMascotaService';
import NotificationService from '../../services/notificationService';
import { useSettings } from '../../context/SettingsContext';

import {
  Container, ModalOverlay, ModalContent, ModalTitle, Label, Input, NotasInput,
  PickerContainer, HoraSelector, HoraText, BtnContainer, CancelarBtn, CancelarText,
  GuardarBtn, GuardarText, EventosContainer, EventoItem, EventoHeader, EventoTitle,
  EliminarBtn, EliminarText, EventoNotas, ModalScrollContainer, getCalendarTheme,
  EmptyContainer, EmptyText, EmptyIcon, TipoBadge, TipoText, AppointmentsHeader,
  AppointmentsTitle, AddButton, AddButtonText, EventoMascota,
  colors, ReminderContainer, ReminderLabel,
  ReminderOptionsContainer, ReminderOption, ReminderOptionText
} from '../../styles/EventosStyles';

// Configuración de localización
LocaleConfig.locales['es'] = {
  monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  monthNamesShort: ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'],
  dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  dayNamesShort: ['Dom.', 'Lun.', 'Mar.', 'Mié.', 'Jue.', 'Vie.', 'Sáb.'],
  today: 'Hoy'
};

LocaleConfig.locales['en'] = {
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthNamesShort: ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['Sun.', 'Mon.', 'Tue.', 'Wed.', 'Thu.', 'Fri.', 'Sat.'],
  today: 'Today'
};

const eventColors = {
  vacuna: colors.error,
  consulta: '#3b82f6',
  medicamento: colors.success,
  baño: '#8b5cf6',
  desparasitacion: colors.warning,
  otro: colors.textTertiary,
};

const getColorByType = (type) => eventColors[type] || colors.textTertiary;

// ✅ helper: YYYY-MM-DD LOCAL (NO UTC)
const getTodayString = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// ✅ helper: Date local a medianoche desde YYYY-MM-DD
const ymdToLocalMidnight = (ymd) => {
  if (!ymd) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
};

// ✅ helper: inicio del día local
const startOfLocalDay = (dateLike) => {
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
};

const EventosScreen = ({ navigation }) => {
  const { settings } = useSettings();
  const { t, i18n } = useTranslation();

  const isDark = settings?.theme === 'dark';

  LocaleConfig.defaultLocale = settings?.language === 'en' ? 'en' : 'es';

  const reminderOptions = [
    { value: 0, label: t('eventos.reminders.atMoment') },
    { value: 15, label: t('eventos.reminders.fifteenMinutesBefore') },
    { value: 30, label: t('eventos.reminders.thirtyMinutesBefore') },
    { value: 60, label: t('eventos.reminders.oneHourBefore') },
    { value: 120, label: t('eventos.reminders.twoHoursBefore') },
    { value: 1440, label: t('eventos.reminders.oneDayBefore') },
    { value: 2880, label: t('eventos.reminders.twoDaysBefore') },
    { value: 10080, label: t('eventos.reminders.oneWeekBefore') }
  ];

  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [eventos, setEventos] = useState([]);
  const [markedDates, setMarkedDates] = useState({});
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // formulario
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [type, setType] = useState('vacuna');
  const [horaEvento, setHoraEvento] = useState(new Date());
  const [mostrarHora, setMostrarHora] = useState(false);
  const [mascotaId, setMascotaId] = useState(null);
  const [mascotas, setMascotas] = useState([]);
  const [reminderMinutes, setReminderMinutes] = useState(1440);

  const tiposEventos = ['vacuna', 'consulta', 'medicamento', 'baño', 'desparasitacion', 'otro'];

  const construirFechaEvento = useCallback(() => {
    const [yyyy, mm, dd] = selectedDate.split('-').map(Number);
    const horas = horaEvento.getHours();
    const minutos = horaEvento.getMinutes();
    return new Date(yyyy, mm - 1, dd, horas, minutos, 0, 0);
  }, [selectedDate, horaEvento]);

  const esFechaPasada = useCallback(() => {
    const sel = ymdToLocalMidnight(selectedDate);
    const hoy = startOfLocalDay(new Date());
    if (!sel || !hoy) return false;
    return sel.getTime() < hoy.getTime();
  }, [selectedDate]);

  useEffect(() => {
    const inicializar = async () => {
      await NotificationService.configurarNotificaciones();
    };
    inicializar();

    const limpiar = NotificationService.configurarListenersNotificaciones(navigation);
    return limpiar;
  }, [navigation]);

  useEffect(() => {
    const cargarDatosIniciales = async () => {
      setIsLoading(true);
      try {
        const misMascotas = await getMisPerfiles();

        if (misMascotas && misMascotas.length > 0) {
          setMascotas(misMascotas);
          setMascotaId(misMascotas[0].id);
        } else {
          Alert.alert(
            t('eventos.alerts.noPetsTitle'),
            t('eventos.alerts.noPetsMessage'),
            [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
          );
          setMascotas([]);
        }

        const eventosData = await getEventos();
        setEventos(eventosData);
      } catch (error) {
        console.error('Error al cargar datos iniciales:', error);
        Alert.alert(t('common.error'), t('eventos.alerts.loadInitialError'));
      } finally {
        setIsLoading(false);
      }
    };
    cargarDatosIniciales();
  }, [navigation, t]);

  useEffect(() => {
    const recargarAlEnfocar = async () => {
      try {
        const eventosData = await getEventos();
        setEventos(eventosData);
      } catch (e) {
        console.log("No se pudieron recargar los eventos al enfocar la pantalla.");
      }
    };
    const unsubscribe = navigation.addListener('focus', recargarAlEnfocar);
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    const newMarkedDates = {};
    eventos.forEach(evento => {
      const date = evento.date;
      if (!newMarkedDates[date]) newMarkedDates[date] = { dots: [] };

      if (!newMarkedDates[date].dots.some(dot => dot.key === evento.type)) {
        newMarkedDates[date].dots.push({
          key: evento.type,
          color: getColorByType(evento.type),
          selectedDotColor: 'white'
        });
      }
    });

    if (selectedDate) {
      newMarkedDates[selectedDate] = {
        ...newMarkedDates[selectedDate],
        selected: true,
        selectedColor: colors.primary,
        disableTouchEvent: true,
      };
    }

    setMarkedDates(newMarkedDates);
  }, [eventos, selectedDate]);

  const recargarEventos = async () => {
    try {
      setIsLoading(true);
      const eventosData = await getEventos();
      setEventos(eventosData);
    } catch (error) {
      Alert.alert(t('common.error'), t('eventos.alerts.reloadError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
  };

  const limpiarFormulario = () => {
    setTitle('');
    setNotes('');
    setType('vacuna');
    setHoraEvento(new Date());
    setReminderMinutes(1440);
  };

  const abrirFormulario = () => {
    if (mascotas.length === 0) {
      Alert.alert(t('eventos.alerts.noPetsShortTitle'), t('eventos.alerts.noPetsShortMessage'));
      return;
    }
    if (!selectedDate) {
      Alert.alert(t('eventos.alerts.selectDateTitle'), t('eventos.alerts.selectDateMessage'));
      return;
    }

    if (esFechaPasada()) {
      Alert.alert(
        t('eventos.alerts.pastDateTitle'),
        t('eventos.alerts.pastDateMessage')
      );
      return;
    }

    limpiarFormulario();

    const nuevaHora = new Date();
    const [yyyy, mm, dd] = selectedDate.split('-');
    nuevaHora.setFullYear(parseInt(yyyy), parseInt(mm) - 1, parseInt(dd));
    setHoraEvento(nuevaHora);

    setModalVisible(true);
  };

  const validarFormulario = () => {
    if (!title.trim()) {
      Alert.alert(t('common.error'), t('eventos.alerts.titleRequired'));
      return false;
    }
    if (!mascotaId) {
      Alert.alert(t('common.error'), t('eventos.alerts.petRequired'));
      return false;
    }

    const fechaEvento = construirFechaEvento();
    const ahora = new Date();

    if (fechaEvento < ahora) {
      Alert.alert(t('common.error'), t('eventos.alerts.noPastEvents'));
      return false;
    }

    return true;
  };

  const programarNotificacion = async (eventoCreado) => {
    try {
      if (!settings?.notifications?.eventos) {
        return { notificationId: null, minutosAntesUsados: null, reason: 'disabled_by_settings' };
      }

      const fechaEvento = construirFechaEvento();
      const ahora = new Date();

      let minutosAntes = reminderMinutes;
      let fechaRecordatorio = new Date(fechaEvento.getTime() - minutosAntes * 60 * 1000);

      if (fechaRecordatorio <= ahora) {
        minutosAntes = 0;
        fechaRecordatorio = fechaEvento;
      }

      const mascotaNombre = mascotas.find(m => m.id === mascotaId)?.nombre || t('eventos.defaultPetName');

      const notificationId = await NotificationService.programarNotificacionEvento({
        eventoId: eventoCreado.id,
        titulo: title.trim(),
        tipoEvento: type,
        mascotaNombre,
        fechaEvento,
        minutosAntes,
        fechaRecordatorio,
      });

      return { notificationId, minutosAntesUsados: minutosAntes, reason: null };
    } catch (error) {
      console.error('Error programando notificación:', error);

      if (String(error?.message).includes('notificaciones_no_permitidas')) {
        return { notificationId: null, minutosAntesUsados: null, reason: 'permission_denied' };
      }

      return { notificationId: null, minutosAntesUsados: null, reason: 'unknown' };
    }
  };

  const agendarEvento = async () => {
    if (!validarFormulario()) return;

    try {
      const nuevoEvento = {
        title: title.trim(),
        date: selectedDate,
        notes: notes.trim() || null,
        type,
        mascotaId,
      };

      const eventoCreado = await createEvento(nuevoEvento);

      const { notificationId, minutosAntesUsados, reason } = await programarNotificacion(eventoCreado);

      if (!settings?.notifications?.eventos) {
        Alert.alert(
          t('eventos.alerts.successTitle'),
          t('eventos.alerts.savedWithoutReminder')
        );
      } else if (notificationId) {
        let mensaje = t('eventos.alerts.savedWithReminder');
        if (minutosAntesUsados === 0 && reminderMinutes !== 0) {
          mensaje = t('eventos.alerts.savedAdjustedReminder');
        }
        Alert.alert(t('eventos.alerts.successTitle'), mensaje);
      } else {
        let msg = t('eventos.alerts.savedReminderError');
        if (reason === 'permission_denied') {
          msg += t('eventos.alerts.permissionDeniedExtra');
        } else {
          msg += t('eventos.alerts.unknownReminderExtra');
        }
        Alert.alert(t('eventos.alerts.successTitle'), msg);
      }

      setModalVisible(false);
      await recargarEventos();
    } catch (error) {
      Alert.alert(t('common.error'), `${t('eventos.alerts.saveErrorPrefix')}${error.message || t('eventos.alerts.unknownError')}`);
    }
  };

  const eliminarEvento = async (eventoId) => {
    Alert.alert(
      t('eventos.alerts.deleteConfirmTitle'),
      t('eventos.alerts.deleteConfirmMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEvento(eventoId);
              await NotificationService.cancelarNotificacion(String(eventoId));
              Alert.alert(t('eventos.alerts.deleteSuccessTitle'), t('eventos.alerts.deleteSuccessMessage'));
              await recargarEventos();
            } catch (error) {
              Alert.alert(t('common.error'), t('eventos.alerts.deleteError'));
            }
          }
        }
      ]
    );
  };

  const renderEventoItem = ({ item }) => (
    <EventoItem borderColor={getColorByType(item.type)} $isDark={isDark}>
      <EventoHeader>
        <EventoTitle $isDark={isDark}>{item.title}</EventoTitle>
        <EliminarBtn $isDark={isDark} onPress={() => eliminarEvento(item.id)}>
          <EliminarText>🗑️</EliminarText>
        </EliminarBtn>
      </EventoHeader>

      <EventoMascota $isDark={isDark}>
        🐕 {item.mascota_nombre || t('eventos.unspecifiedPet')}
      </EventoMascota>

      <TipoBadge bgColor={getColorByType(item.type)}>
        <TipoText>{t(`eventos.types.${item.type}`)}</TipoText>
      </TipoBadge>

      {item.notes && <EventoNotas $isDark={isDark}>📝 {item.notes}</EventoNotas>}
    </EventoItem>
  );

  const renderEmptyList = () => (
    <EmptyContainer>
      <EmptyIcon $isDark={isDark}>🗓️</EmptyIcon>
      <EmptyText $isDark={isDark}>{t('eventos.empty.noEvents')}</EmptyText>
      <EmptyText $isDark={isDark}>{t('eventos.empty.addEvent')}</EmptyText>
    </EmptyContainer>
  );

  const renderCalendarHeader = () => (
    <Fragment>
      <Calendar
        onDayPress={handleDayPress}
        markedDates={markedDates}
        markingType={'multi-dot'}
        theme={getCalendarTheme(isDark)}
        style={{
          margin: 10,
          borderRadius: 12,
          elevation: 3,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          backgroundColor: isDark ? '#1e293b' : colors.surface,
        }}
        monthFormat={'MMMM yyyy'}
        firstDay={1}
      />

      <AppointmentsHeader $isDark={isDark}>
        <AppointmentsTitle $isDark={isDark}>
          📅 {t('eventos.header.eventsOf')} {selectedDate}{esFechaPasada() ? ` ${t('eventos.header.past')}` : ''}
        </AppointmentsTitle>

        <AddButton onPress={abrirFormulario}>
          <AddButtonText>{t('eventos.header.addButton')}</AddButtonText>
        </AddButton>
      </AppointmentsHeader>

      {!settings?.notifications?.eventos && (
        <EmptyText $isDark={isDark} style={{ marginHorizontal: 16, marginTop: 8 }}>
          {t('eventos.header.remindersDisabled')}
        </EmptyText>
      )}
    </Fragment>
  );

  if (isLoading) {
    return (
      <Container $isDark={isDark} style={{ justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <EmptyText $isDark={isDark}>{t('eventos.loadingAgenda')}</EmptyText>
      </Container>
    );
  }

  return (
    <Container $isDark={isDark}>
      <EventosContainer
        data={eventos.filter(e => e.date === selectedDate)}
        renderItem={renderEventoItem}
        keyExtractor={item => item.id.toString()}
        ListHeaderComponent={renderCalendarHeader}
        ListEmptyComponent={renderEmptyList}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      <Modal visible={modalVisible} transparent animationType="slide">
        <ModalOverlay>
          <ModalContent $isDark={isDark}>
            <ModalScrollContainer showsVerticalScrollIndicator={false}>
              <ModalTitle $isDark={isDark}>
                {t('eventos.modal.newEvent')} - {selectedDate}
              </ModalTitle>

              <Label $isDark={isDark}>{t('eventos.form.title')} *</Label>
              <Input
                $isDark={isDark}
                placeholder={t('eventos.form.titlePlaceholder')}
                value={title}
                onChangeText={setTitle}
              />

              <Label $isDark={isDark}>{t('eventos.form.pet')} *</Label>
              <PickerContainer $isDark={isDark}>
                <Picker
                  selectedValue={mascotaId}
                  onValueChange={(itemValue) => setMascotaId(itemValue)}
                  enabled={mascotas.length > 0}
                  dropdownIconColor={isDark ? '#f1f5f9' : colors.textPrimary}
                  style={{
                    color: isDark ? '#f1f5f9' : colors.textPrimary,
                    backgroundColor: isDark ? '#1e293b' : colors.surfaceElevated,
                  }}
                >
                  {mascotas.map(m => (
                    <Picker.Item key={m.id} label={`🐕 ${m.nombre}`} value={m.id} />
                  ))}
                </Picker>
              </PickerContainer>

              <Label $isDark={isDark}>{t('eventos.form.type')} *</Label>
              <PickerContainer $isDark={isDark}>
                <Picker
                  selectedValue={type}
                  onValueChange={setType}
                  dropdownIconColor={isDark ? '#f1f5f9' : colors.textPrimary}
                  style={{
                    color: isDark ? '#f1f5f9' : colors.textPrimary,
                    backgroundColor: isDark ? '#1e293b' : colors.surfaceElevated,
                  }}
                >
                  {tiposEventos.map(tiposEvento => (
                    <Picker.Item
                      key={tiposEvento}
                      label={t(`eventos.types.${tiposEvento}`)}
                      value={tiposEvento}
                    />
                  ))}
                </Picker>
              </PickerContainer>

              <Label $isDark={isDark}>{t('eventos.form.time')}</Label>
              <HoraSelector $isDark={isDark} onPress={() => setMostrarHora(true)}>
                <Text>⏰</Text>
                <HoraText $isDark={isDark}>
                  {horaEvento.toLocaleTimeString(i18n.language === 'en' ? 'en-US' : 'es-ES', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </HoraText>
              </HoraSelector>

              {mostrarHora && (
                <DateTimePicker
                  value={horaEvento}
                  mode="time"
                  is24Hour={true}
                  display="default"
                  onChange={(e, date) => {
                    setMostrarHora(false);
                    if (date) setHoraEvento(date);
                  }}
                />
              )}

              <ReminderContainer>
                <ReminderLabel $isDark={isDark}>{t('eventos.form.remindMe')}</ReminderLabel>
                {!settings?.notifications?.eventos && (
                  <EmptyText $isDark={isDark} style={{ marginBottom: 8 }}>
                    {t('eventos.form.remindersDisabledMessage')}
                  </EmptyText>
                )}
                <ReminderOptionsContainer>
                  {reminderOptions.map((option) => (
                    <ReminderOption
                      key={option.value}
                      selected={reminderMinutes === option.value}
                      $isDark={isDark}
                      onPress={() => setReminderMinutes(option.value)}
                    >
                      <ReminderOptionText selected={reminderMinutes === option.value} $isDark={isDark}>
                        {option.label}
                      </ReminderOptionText>
                    </ReminderOption>
                  ))}
                </ReminderOptionsContainer>
              </ReminderContainer>

              <Label $isDark={isDark}>{t('eventos.form.notes')}</Label>
              <NotasInput
                $isDark={isDark}
                placeholder={t('eventos.form.notesPlaceholder')}
                value={notes}
                onChangeText={setNotes}
                multiline
              />

              <BtnContainer $isDark={isDark}>
                <CancelarBtn $isDark={isDark} onPress={() => setModalVisible(false)}>
                  <CancelarText $isDark={isDark}>{t('common.cancel')}</CancelarText>
                </CancelarBtn>

                <GuardarBtn onPress={agendarEvento}>
                  <GuardarText>{t('common.save')}</GuardarText>
                </GuardarBtn>
              </BtnContainer>
            </ModalScrollContainer>
          </ModalContent>
        </ModalOverlay>
      </Modal>
    </Container>
  );
};

export default EventosScreen;