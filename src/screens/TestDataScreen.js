// Mobile/src/screens/TestDataScreen.js
// PANTALLA TEMPORAL PARA LLENAR FIREBASE CON DATOS DE PRUEBA

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator,
  ScrollView,
  SafeAreaView
} from 'react-native';
import styled from 'styled-components/native';
import { 
  llenarFirebaseCompleto,
  llenarDemo,
  llenarSoloHoy,
  llenarUltimoMes,
  limpiarTodo,
  configurarUsuario
} from '../context/datosrandom';

// Estilos
const Container = styled(SafeAreaView)`
  flex: 1;
  background-color: #f8fafc;
`;

const ScrollContainer = styled(ScrollView)`
  flex: 1;
  padding: 20px;
`;

const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 30px;
  color: #1f2937;
  margin-top: 20px;
`;

const Section = styled.View`
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid #e5e7eb;
`;

const SectionTitle = styled.Text`
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 15px;
`;

const Button = styled.TouchableOpacity`
  background-color: ${props => 
    props.danger ? '#ef4444' : 
    props.success ? '#10b981' : 
    props.warning ? '#f59e0b' : '#3b82f6'};
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 10px;
  align-items: center;
  opacity: ${props => props.disabled ? 0.6 : 1};
`;

const ButtonText = styled.Text`
  color: white;
  font-weight: 600;
  font-size: 16px;
`;

const InfoText = styled.Text`
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 15px;
  line-height: 20px;
`;

const StatusText = styled.Text`
  color: ${props => props.success ? '#10b981' : props.error ? '#ef4444' : '#374151'};
  font-size: 16px;
  text-align: center;
  margin: 15px 0;
  font-weight: 500;
`;

const TestDataScreen = () => {
  const [cargando, setCargando] = useState(false);
  const [estado, setEstado] = useState('');

  const ejecutarLlenado = async (tipoLlenado, nombreFuncion) => {
    setCargando(true);
    setEstado(`Iniciando ${tipoLlenado}...`);
    
    try {
      // Configurar datos de tu mascota (personaliza aquí)
      configurarUsuario('1', {
        id: 'mascota_real_001',
        nombre: 'Berlios',
        raza: 'Cachuchin',
        collar_id: 'device01'
      });

      let resultado;
      setEstado(`Ejecutando ${tipoLlenado}...`);
      
      switch (nombreFuncion) {
        case 'hoy':
          resultado = await llenarSoloHoy();
          break;
        case 'semana':
          resultado = await llenarDemo();
          break;
        case 'mes':
          resultado = await llenarUltimoMes();
          break;
        case 'completo':
          resultado = await llenarFirebaseCompleto(4);
          break;
        case 'limpiar':
          await limpiarTodo();
          resultado = 'Datos limpiados';
          break;
      }

      setEstado(`✅ ¡${tipoLlenado} completado! ${resultado} registros`);
      
      Alert.alert(
        '🎉 ¡Éxito!', 
        `${tipoLlenado} completado exitosamente.\n\n${resultado} registros agregados a Firebase.\n\n¡Ahora ve a tu pantalla de Historial para ver los datos!`,
        [{ text: 'Entendido', style: 'default' }]
      );

    } catch (error) {
      console.error('Error:', error);
      setEstado(`❌ Error en ${tipoLlenado}: ${error.message}`);
      
      Alert.alert(
        'Error', 
        `No se pudo completar ${tipoLlenado}:\n\n${error.message}`,
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <Container>
      <ScrollContainer showsVerticalScrollIndicator={false}>
        <Title>🔧 Llenar Firebase con Datos</Title>
        
        {estado ? (
          <StatusText success={estado.includes('✅')} error={estado.includes('❌')}>
            {estado}
          </StatusText>
        ) : null}

        {cargando && (
          <View style={{ alignItems: 'center', marginBottom: 20 }}>
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text style={{ marginTop: 10, color: '#6b7280' }}>Procesando...</Text>
          </View>
        )}

        {/* Opciones Rápidas */}
        <Section>
          <SectionTitle>⚡ Opciones Rápidas</SectionTitle>
          
          <InfoText>
            Perfecto para pruebas inmediatas. Los datos aparecerán en tu pantalla de Historial.
          </InfoText>

          <Button 
            success 
            onPress={() => ejecutarLlenado('Llenado de Hoy', 'hoy')}
            disabled={cargando}
          >
            <ButtonText>🏃‍♂️ Llenar Solo Hoy (5 min)</ButtonText>
          </Button>

          <Button 
            onPress={() => ejecutarLlenado('Llenado de Última Semana', 'semana')}
            disabled={cargando}
          >
            <ButtonText>📅 Llenar Última Semana</ButtonText>
          </Button>
        </Section>

        {/* Opciones Completas */}
        <Section>
          <SectionTitle>📊 Opciones Completas</SectionTitle>
          
          <InfoText>
            Para presentaciones y demostraciones completas. Generará historial completo con estadísticas.
          </InfoText>

          <Button 
            warning
            onPress={() => ejecutarLlenado('Llenado de Último Mes', 'mes')}
            disabled={cargando}
          >
            <ButtonText>📈 Llenar Último Mes</ButtonText>
          </Button>

          <Button 
            onPress={() => ejecutarLlenado('Llenado Completo (4 meses)', 'completo')}
            disabled={cargando}
          >
            <ButtonText>🚀 Llenar 4 Meses Completos</ButtonText>
          </Button>
        </Section>

        {/* Limpieza */}
        <Section>
          <SectionTitle>🧹 Limpieza</SectionTitle>
          
          <InfoText>
            Si algo sale mal o quieres empezar de nuevo, puedes limpiar todos los datos.
          </InfoText>

          <Button 
            danger
            onPress={() => {
              Alert.alert(
                '⚠️ Confirmar',
                '¿Estás seguro de que quieres eliminar TODOS los datos del historial?',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  { 
                    text: 'Sí, eliminar', 
                    style: 'destructive',
                    onPress: () => ejecutarLlenado('Limpieza de Datos', 'limpiar')
                  }
                ]
              );
            }}
            disabled={cargando}
          >
            <ButtonText>🗑️ Limpiar Todos los Datos</ButtonText>
          </Button>
        </Section>

        {/* Instrucciones */}
        <Section>
          <SectionTitle>📋 Instrucciones</SectionTitle>
          
          <InfoText>
            1. Ejecuta cualquier opción de llenado UNA SOLA VEZ
            {'\n'}2. Espera a que aparezca el mensaje de éxito
            {'\n'}3. Ve a tu pantalla de "Historial" 
            {'\n'}4. Selecciona las fechas que llenaste
            {'\n'}5. ¡Ya tienes datos para tu presentación!
            {'\n'}{'\n'}NOTA: Una vez que tengas los datos, puedes eliminar esta pantalla de prueba.
          </InfoText>
        </Section>

        <View style={{ height: 50 }} />
      </ScrollContainer>
    </Container>
  );
};

export default TestDataScreen;