import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Button,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

import { getMiPerfilUsuario } from '../../services/userService';
import { getMisPerfiles } from '../../services/perfilMascotaService';

import {
  ScreenContainer,
  Section,
  Card,
  SectionHeader,
  Title,
  PetName,
  Label,
  Value,
  EditLink,
  AvatarImage,
  AvatarPlaceholder,
  InfoRow,
  InfoTextContainer,
} from '../../styles/ProfileStyles';

const ProfileScreen = ({ navigation, route }) => {
  const [usuario, setUsuario] = useState(null);
  const [mascotas, setMascotas] = useState([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState(null);

  const fetchInFlightRef = useRef(false);
  const firstLoadDoneRef = useRef(false);

  const cargarDatos = useCallback(async ({ modo = 'initial' } = {}) => {
    if (fetchInFlightRef.current) return;
    fetchInFlightRef.current = true;

    try {
      setError(null);

      if (modo === 'refresh') setRefreshing(true);
      else setInitialLoading(true);

      const [datosUsuario, datosMascotas] = await Promise.all([
        getMiPerfilUsuario(),
        getMisPerfiles(),
      ]);

      setUsuario(datosUsuario);
      setMascotas(Array.isArray(datosMascotas) ? datosMascotas : []);
      firstLoadDoneRef.current = true;
    } catch (err) {
      setError('No se pudieron cargar los datos. Por favor, intenta de nuevo.');
    } finally {
      if (modo === 'refresh') setRefreshing(false);
      else setInitialLoading(false);

      fetchInFlightRef.current = false;
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!firstLoadDoneRef.current) {
        cargarDatos({ modo: 'initial' });
      }
    }, [cargarDatos])
  );

  useEffect(() => {
    if (route.params?.updatedUser) {
      setUsuario(route.params.updatedUser);
      navigation.setParams({ updatedUser: null });
    }
  }, [route.params?.updatedUser, navigation]);

  const onRefresh = useCallback(() => {
    cargarDatos({ modo: 'refresh' });
  }, [cargarDatos]);

  const formatFecha = (iso) => {
    try {
      if (!iso) return 'No especificado';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return 'No especificado';
      return d.toLocaleDateString();
    } catch {
      return 'No especificado';
    }
  };

  const labelEspecie = (raw) => {
    const e = (raw || '').toString().toLowerCase().trim();
    if (e === 'canino' || e === 'perro') return 'Perro';
    if (e === 'felino' || e === 'gato') return 'Gato';
    return raw || 'No especificado';
  };

  const iconEspecie = (raw) => {
    const e = (raw || '').toString().toLowerCase().trim();
    return e === 'canino' || e === 'perro' ? 'dog' : 'cat';
  };

  const formatCollar = (collarId) => {
    const clean = String(collarId || '').trim();
    return clean ? clean : 'No vinculado';
  };

  if (error && !usuario && initialLoading) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <Button
          title="Reintentar"
          onPress={() => cargarDatos({ modo: 'initial' })}
          color="#42a8a1"
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScreenContainer
        contentContainerStyle={{ paddingBottom: 28, paddingTop: 14 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#42a8a1']} />
        }
      >
        {/* ======= SECCIÓN USUARIO ======= */}
        <Section style={{ paddingHorizontal: 18 }}>
          <SectionHeader>
            <Title>Mi perfil</Title>

            {usuario && (
              <EditLink
                onPress={() => navigation.navigate('EditUserProfile', { usuario })}
                activeOpacity={0.85}
                style={styles.editLinkCompact}
              >
                <Feather name="edit-2" size={16} color="#42a8a1" />
              </EditLink>
            )}
          </SectionHeader>

          <Card>
            <InfoRow style={{ marginTop: 0 }}>
              <Ionicons name="person-circle-outline" size={28} color="#4a5568" />
              <InfoTextContainer>
                <Label>Nombre completo</Label>
                <Value>
                  {usuario?.nombre || usuario?.apellido
                    ? `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim()
                    : 'No especificado'}
                </Value>
              </InfoTextContainer>
            </InfoRow>

            <InfoRow>
              <Ionicons name="mail-outline" size={24} color="#4a5568" />
              <InfoTextContainer>
                <Label>Email</Label>
                <Value>{usuario?.email || 'No especificado'}</Value>
              </InfoTextContainer>
            </InfoRow>

            <InfoRow>
              <Ionicons name="call-outline" size={24} color="#4a5568" />
              <InfoTextContainer>
                <Label>Teléfono</Label>
                <Value>{usuario?.telefono || 'No especificado'}</Value>
              </InfoTextContainer>
            </InfoRow>
          </Card>
        </Section>

        {/* ======= SECCIÓN MASCOTAS ======= */}
        <Section style={{ paddingHorizontal: 18 }}>
          <SectionHeader>
            <Title>Mis mascotas</Title>
          </SectionHeader>

          {mascotas.length > 0 ? (
            mascotas.map((mascota) => (
              <Card key={mascota.id} style={styles.petCard}>
                <View style={styles.petHeader}>
                  {mascota.foto_url ? (
                    <AvatarImage source={{ uri: mascota.foto_url }} style={styles.petAvatar} />
                  ) : (
                    <AvatarPlaceholder style={styles.petAvatar}>
                      <MaterialCommunityIcons name="paw" size={26} color="#a0aec0" />
                    </AvatarPlaceholder>
                  )}

                  <View style={{ flex: 1 }}>
                    <View style={styles.petTitleRow}>
                      <PetName numberOfLines={1} style={styles.petName}>
                        {mascota.nombre}
                      </PetName>

                      <TouchableOpacity
                        onPress={() => navigation.navigate('EditPetProfile', { mascota })}
                        style={styles.iconEditBtn}
                        activeOpacity={0.8}
                      >
                        <Feather name="edit-2" size={18} color="#42a8a1" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.petSub}>
                      {mascota.raza ? mascota.raza : labelEspecie(mascota.especie)}
                    </Text>
                  </View>
                </View>

                <View style={styles.petDetails}>
                  <InfoRow style={{ marginTop: 0 }}>
                    <MaterialCommunityIcons
                      name={iconEspecie(mascota.especie)}
                      size={22}
                      color="#4a5568"
                    />
                    <InfoTextContainer>
                      <Label>Especie</Label>
                      <Value>{labelEspecie(mascota.especie)}</Value>
                    </InfoTextContainer>
                  </InfoRow>

                  <InfoRow>
                    <Ionicons name="calendar-outline" size={22} color="#4a5568" />
                    <InfoTextContainer>
                      <Label>Fecha de nacimiento</Label>
                      <Value>{formatFecha(mascota.fecha_nacimiento)}</Value>
                    </InfoTextContainer>
                  </InfoRow>

                  <InfoRow>
                    <MaterialCommunityIcons
                      name={mascota.genero === 'Macho' ? 'gender-male' : 'gender-female'}
                      size={22}
                      color="#4a5568"
                    />
                    <InfoTextContainer>
                      <Label>Género</Label>
                      <Value>{mascota.genero || 'No especificado'}</Value>
                    </InfoTextContainer>
                  </InfoRow>

                  {/* ✅ NUEVO: mostrar collar */}
                  <InfoRow>
                    <Ionicons name="hardware-chip-outline" size={22} color="#4a5568" />
                    <InfoTextContainer>
                      <Label>Collar vinculado</Label>
                      <Value style={styles.collarValue}>{formatCollar(mascota.collar_id)}</Value>
                    </InfoTextContainer>
                  </InfoRow>

                  <InfoRow>
                    <Feather name="clipboard" size={22} color="#4a5568" />
                    <InfoTextContainer>
                      <Label>Notas</Label>
                      <Value numberOfLines={3}>{mascota.notas_adicionales || 'Sin notas.'}</Value>
                    </InfoTextContainer>
                  </InfoRow>
                </View>
              </Card>
            ))
          ) : (
            <Card style={{ marginTop: 12 }}>
              <Text style={styles.infoText}>Aún no tienes mascotas registradas.</Text>
            </Card>
          )}

          {error && firstLoadDoneRef.current && (
            <Text style={styles.softErrorText}>⚠️ {error}</Text>
          )}
        </Section>
      </ScreenContainer>

      {initialLoading && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#42a8a1" />
            <Text style={styles.loadingText}>Cargando perfiles...</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f4f4f8',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 15,
    textAlign: 'center',
  },
  softErrorText: {
    marginTop: 14,
    color: '#b45309',
    textAlign: 'center',
  },

  infoText: {
    textAlign: 'center',
    color: '#718096',
    paddingVertical: 18,
    fontSize: 15,
  },

  editLinkCompact: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(66,168,161,0.10)',
  },

  petCard: {
    marginTop: 14,
    padding: 18,
  },
  petHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  petAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginRight: 14,
    borderWidth: 2,
    borderColor: '#42a8a1',
  },
  petTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  petName: {
    maxWidth: '85%',
  },
  petSub: {
    marginTop: 2,
    fontSize: 13,
    color: '#718096',
    textTransform: 'capitalize',
  },
  iconEditBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(66,168,161,0.10)',
  },
  petDetails: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
    marginTop: 10,
  },

  // ✅ estilo para que el collar se vea bonito
  collarValue: {
    textTransform: 'uppercase',
    color: '#2d6e68',
    fontWeight: '700',
  },

  loadingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(248, 250, 250, 0.55)',
  },
  loadingBox: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#edf2f7',
    alignItems: 'center',
    minWidth: 220,
  },
  loadingText: {
    marginTop: 10,
    color: '#718096',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ProfileScreen;