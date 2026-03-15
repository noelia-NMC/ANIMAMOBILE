import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ActivityIndicator, Platform, StatusBar } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../../context/SettingsContext';

import { getMisPerfiles } from '../../services/perfilMascotaService';
import { generarYCompartirReporte } from '../../services/reportesService';

import {
  Container,
  ScrollContainer,
  Card,
  CardTitle,
  CardDescription,
  SectionTitle,
  OptionGrid,
  OptionCard,
  OptionTitle,
  OptionText,
  Label,
  PickerBox,
  DateRow,
  DateCol,
  DateButton,
  DateButtonText,
  ExportButton,
  ExportButtonText,
  RowBetween,
  SmallBadge,
  SmallBadgeText,
  Separator,
  getReportesColors,
} from '../../styles/ReportesStyles';

const getFirstDayOfMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

export default function ReportesScreen({ navigation }) {
  const { t, i18n } = useTranslation();
  const { isDarkMode } = useSettings();
  const colors = getReportesColors(isDarkMode);

  const REPORT_TYPES = [
    {
      key: 'eventos',
      title: t('reportes.types.events'),
      desc: t('reportes.types.eventsDesc'),
      icon: 'calendar-check-outline',
      type: 'mci',
    },
    {
      key: 'teleconsultas',
      title: t('reportes.types.teleconsults'),
      desc: t('reportes.types.teleconsultsDesc'),
      icon: 'videocam-outline',
      type: 'ion',
    },
    {
      key: 'rescates',
      title: t('reportes.types.rescues'),
      desc: t('reportes.types.rescuesDesc'),
      icon: 'paw-outline',
      type: 'ion',
    },
  ];

  const FORMATS = [
    {
      key: 'pdf',
      title: 'PDF',
      desc: t('reportes.formats.pdfDesc'),
      icon: 'file-pdf-box',
    },
    {
      key: 'xlsx',
      title: 'Excel',
      desc: t('reportes.formats.excelDesc'),
      icon: 'microsoft-excel',
    },
  ];

  const formatDateLabel = (date) => {
    if (!date) return t('reportes.selectDate');
    return new Date(date).toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'es-ES');
  };

  const [tiposSeleccionados, setTiposSeleccionados] = useState(['eventos']);
  const [formato, setFormato] = useState('pdf');

  const [mascotas, setMascotas] = useState([]);
  const [mascotaId, setMascotaId] = useState('');

  const [loadingMascotas, setLoadingMascotas] = useState(true);
  const [generando, setGenerando] = useState(false);

  const [fechaInicio, setFechaInicio] = useState(getFirstDayOfMonth());
  const [fechaFin, setFechaFin] = useState(new Date());

  const [showInicio, setShowInicio] = useState(false);
  const [showFin, setShowFin] = useState(false);

  const requiereMascota = useMemo(() => {
    return tiposSeleccionados.some(
      (tipo) => tipo === 'eventos' || tipo === 'teleconsultas'
    );
  }, [tiposSeleccionados]);

  useEffect(() => {
    StatusBar.setBarStyle(isDarkMode ? 'light-content' : 'dark-content', true);
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(isDarkMode ? colors.background : '#ffffff', true);
    }
  }, [colors, isDarkMode]);

  useEffect(() => {
    const cargarMascotas = async () => {
      try {
        setLoadingMascotas(true);
        const data = await getMisPerfiles();
        const lista = Array.isArray(data) ? data : [];
        setMascotas(lista);
      } catch (error) {
        Alert.alert(t('common.error'), t('reportes.loadPetsError'));
      } finally {
        setLoadingMascotas(false);
      }
    };

    cargarMascotas();
  }, [t]);

  const mascotaSeleccionada = useMemo(() => {
    return mascotas.find((m) => String(m.id) === String(mascotaId));
  }, [mascotas, mascotaId]);

  const toggleTipoReporte = (key) => {
    setTiposSeleccionados((prev) => {
      const exists = prev.includes(key);

      if (exists) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== key);
      }

      return [...prev, key];
    });
  };

  const validar = () => {
    if (!tiposSeleccionados.length) {
      Alert.alert(t('reportes.missingInfoTitle'), t('reportes.selectAtLeastOneType'));
      return false;
    }

    if (fechaInicio > fechaFin) {
      Alert.alert(
        t('reportes.invalidRangeTitle'),
        t('reportes.invalidRangeMessage')
      );
      return false;
    }

    return true;
  };

  const handleGenerar = async () => {
    if (!validar()) return;

    try {
      setGenerando(true);

      await generarYCompartirReporte({
        mascotaId: mascotaId ? Number(mascotaId) : null,
        tipos: tiposSeleccionados,
        formato,
        rango: {
          inicio: fechaInicio,
          fin: fechaFin,
        },
        nombreMascota: mascotaSeleccionada?.nombre || t('reportes.allPetsFileName'),
      });

      Alert.alert(t('common.success'), t('reportes.generatedOk'));
    } catch (error) {
      Alert.alert(t('common.error'), error.message || t('reportes.generateError'));
    } finally {
      setGenerando(false);
    }
  };

  const renderTipoCard = (item) => {
    const active = tiposSeleccionados.includes(item.key);

    return (
      <OptionCard
        key={item.key}
        selected={active}
        isDarkMode={isDarkMode}
        onPress={() => toggleTipoReporte(item.key)}
      >
        {item.type === 'mci' ? (
          <MaterialCommunityIcons
            name={item.icon}
            size={24}
            color={active ? colors.primary : colors.textSecondary}
          />
        ) : (
          <Ionicons
            name={item.icon}
            size={24}
            color={active ? colors.primary : colors.textSecondary}
          />
        )}

        <OptionTitle isDarkMode={isDarkMode}>{item.title}</OptionTitle>
        <OptionText isDarkMode={isDarkMode}>{item.desc}</OptionText>

        <SmallBadge
          isDarkMode={isDarkMode}
          style={{
            marginTop: 10,
            alignSelf: 'flex-start',
            backgroundColor: active ? colors.primarySoft : colors.surfaceSecondary,
          }}
        >
          <SmallBadgeText
            isDarkMode={isDarkMode}
            style={{ color: active ? colors.primary : colors.textSecondary }}
          >
            {active ? t('reportes.selected') : t('reportes.tapToAdd')}
          </SmallBadgeText>
        </SmallBadge>
      </OptionCard>
    );
  };

  const renderFormatoCard = (item) => {
    const active = formato === item.key;

    return (
      <OptionCard
        key={item.key}
        selected={active}
        isDarkMode={isDarkMode}
        onPress={() => setFormato(item.key)}
      >
        <MaterialCommunityIcons
          name={item.icon}
          size={24}
          color={active ? colors.primary : colors.textSecondary}
        />

        <OptionTitle isDarkMode={isDarkMode}>{item.title}</OptionTitle>
        <OptionText isDarkMode={isDarkMode}>{item.desc}</OptionText>
      </OptionCard>
    );
  };

  return (
    <Container isDarkMode={isDarkMode}>
      <ScrollContainer>
        <Card isDarkMode={isDarkMode}>
          <RowBetween>
            <CardTitle isDarkMode={isDarkMode}>{t('reportes.exportTitle')}</CardTitle>

            <SmallBadge isDarkMode={isDarkMode}>
              <SmallBadgeText isDarkMode={isDarkMode}>
                {t('reportes.formatsBadge')}
              </SmallBadgeText>
            </SmallBadge>
          </RowBetween>

          <CardDescription isDarkMode={isDarkMode}>
            {t('reportes.exportDescription')}
          </CardDescription>
        </Card>

        <Card isDarkMode={isDarkMode}>
          <SectionTitle isDarkMode={isDarkMode}>{t('reportes.step1')}</SectionTitle>

          <OptionGrid>
            {REPORT_TYPES.map(renderTipoCard)}
          </OptionGrid>

          <Separator isDarkMode={isDarkMode} />

          <SectionTitle isDarkMode={isDarkMode}>{t('reportes.step2')}</SectionTitle>

          <OptionGrid>
            {FORMATS.map(renderFormatoCard)}
          </OptionGrid>
        </Card>

        <Card isDarkMode={isDarkMode}>
          <SectionTitle isDarkMode={isDarkMode}>{t('reportes.step3')}</SectionTitle>

          {requiereMascota && (
            <>
              <Label isDarkMode={isDarkMode}>{t('reportes.pet')}</Label>

              <PickerBox isDarkMode={isDarkMode}>
                {loadingMascotas ? (
                  <ActivityIndicator
                    style={{ paddingVertical: 16 }}
                    color={colors.primary}
                  />
                ) : (
                  <Picker
                    selectedValue={mascotaId}
                    onValueChange={(value) => setMascotaId(value)}
                    dropdownIconColor={colors.textPrimary}
                    style={{ color: colors.textPrimary }}
                  >
                    <Picker.Item
                      label={t('reportes.allPets')}
                      value=""
                    />

                    {mascotas.map((m) => (
                      <Picker.Item
                        key={m.id}
                        label={`🐾 ${m.nombre}`}
                        value={String(m.id)}
                      />
                    ))}
                  </Picker>
                )}
              </PickerBox>
            </>
          )}

          <Label isDarkMode={isDarkMode}>{t('reportes.dateRange')}</Label>

          <DateRow>
            <DateCol>
              <Label isDarkMode={isDarkMode}>{t('reportes.from')}</Label>

              <DateButton isDarkMode={isDarkMode} onPress={() => setShowInicio(true)}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={colors.primary}
                />
                <DateButtonText isDarkMode={isDarkMode}>
                  {formatDateLabel(fechaInicio)}
                </DateButtonText>
              </DateButton>
            </DateCol>

            <DateCol>
              <Label isDarkMode={isDarkMode}>{t('reportes.to')}</Label>

              <DateButton isDarkMode={isDarkMode} onPress={() => setShowFin(true)}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={colors.primary}
                />
                <DateButtonText isDarkMode={isDarkMode}>
                  {formatDateLabel(fechaFin)}
                </DateButtonText>
              </DateButton>
            </DateCol>
          </DateRow>

          <ExportButton
            isDarkMode={isDarkMode}
            onPress={handleGenerar}
            disabled={generando}
          >
            {generando ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="download-outline" size={20} color="#fff" />
            )}

            <ExportButtonText>
              {generando ? t('reportes.generating') : t('reportes.generateAndShare')}
            </ExportButtonText>
          </ExportButton>
        </Card>

        {showInicio && (
          <DateTimePicker
            value={fechaInicio}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, date) => {
              setShowInicio(false);
              if (date) setFechaInicio(date);
            }}
          />
        )}

        {showFin && (
          <DateTimePicker
            value={fechaFin}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, date) => {
              setShowFin(false);
              if (date) setFechaFin(date);
            }}
          />
        )}
      </ScrollContainer>
    </Container>
  );
}