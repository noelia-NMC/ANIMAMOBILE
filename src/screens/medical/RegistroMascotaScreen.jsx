// src/screens/RegistroMascotaScreen.jsx

import React, { useState, useRef } from 'react';
import {
    View,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard,
    Pressable
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { registrarPerfilMascota } from '../../services/perfilMascotaService';

// Estilos
import {
    ScreenContainer,
    HeaderContainer,
    Title,
    Subtitle,
    FormSection,
    Label,
    InputContainer,
    Input,
    PickerContainer,
    SpeciesSelector,
    SpeciesButton,
    SpeciesText,
    CollarSection,
    CollarTitle,
    CollarInfo,
    SubmitButton,
    SubmitButtonGradient,
    SubmitButtonText,
    DatePressable
} from '../../styles/RegistroMascotaStyles';

const RegistroMascotaScreen = ({ navigation }) => {
    const [nombre, setNombre] = useState('');
    const [especie, setEspecie] = useState('canino');
    const [raza, setRaza] = useState('');
    const [fechaNacimiento, setFechaNacimiento] = useState(''); // YYYY-MM-DD
    const [genero, setGenero] = useState('');
    const [collarId, setCollarId] = useState('');
    const [loading, setLoading] = useState(false);

    // DatePicker
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [fechaDate, setFechaDate] = useState(null); // Date object

    const yaNavego = useRef(false);

    const formatDateYYYYMMDD = (dateObj) => {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    const openDatePicker = () => {
        Keyboard.dismiss();
        setShowDatePicker(true);
    };

    const onChangeDate = (event, selectedDate) => {
        // Android: si cancela, selectedDate viene undefined
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (!selectedDate) return;

        setFechaDate(selectedDate);
        setFechaNacimiento(formatDateYYYYMMDD(selectedDate));

        // iOS: cerramos manualmente con un segundo toque (pero aquí lo cerramos también para simplicidad)
        if (Platform.OS === 'ios') {
            setShowDatePicker(false);
        }
    };

    const handleRegistro = async () => {
        if (!nombre.trim() || !especie || !fechaNacimiento.trim() || !genero) {
            Alert.alert('Campos incompletos', 'Por favor, completa los campos obligatorios.');
            return;
        }

        setLoading(true);
        try {
            const datosMascota = {
                nombre: nombre.trim(),
                especie,
                raza: raza.trim(),
                fecha_nacimiento: fechaNacimiento.trim(),
                genero,
                collar_id: especie === 'canino' ? collarId.trim() : null
            };

            await registrarPerfilMascota(datosMascota);

            Keyboard.dismiss();

            Alert.alert(
                'Registro completado',
                `La mascota ${nombre.trim()} fue registrada correctamente en ANIMA.\n\nPuede continuar para ingresar al sistema.`,
                [
                    {
                        text: 'Continuar',
                        onPress: () => {
                            if (!yaNavego.current) {
                                yaNavego.current = true;
                                navigation.replace('MainDrawer');
                            }
                        }
                    }
                ]
            );


            if (!yaNavego.current) {
                yaNavego.current = true;
                navigation.replace('MainDrawer');
            }
        } catch (error) {
            Alert.alert('Error de registro', error?.message || 'No se pudo registrar la mascota.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <ScreenContainer>
                    <HeaderContainer>
                        <Subtitle>Un último paso para empezar a cuidar de tu compañero.</Subtitle>
                    </HeaderContainer>

                    <FormSection>
                        <Label>¿Es un perro o un gato?</Label>
                        <SpeciesSelector>
                            <SpeciesButton isActive={especie === 'canino'} onPress={() => setEspecie('canino')}>
                                <Ionicons
                                    name="paw"
                                    size={22}
                                    color={especie === 'canino' ? '#2d6e68' : '#4b5563'}
                                />
                                <SpeciesText isActive={especie === 'canino'}>Perro</SpeciesText>
                            </SpeciesButton>

                            <SpeciesButton isActive={especie === 'felino'} onPress={() => setEspecie('felino')}>
                                <Ionicons
                                    name="logo-octocat"
                                    size={22}
                                    color={especie === 'felino' ? '#2d6e68' : '#4b5563'}
                                />
                                <SpeciesText isActive={especie === 'felino'}>Gato</SpeciesText>
                            </SpeciesButton>
                        </SpeciesSelector>
                    </FormSection>

                    <FormSection>
                        <Label>Nombre de tu mascota</Label>
                        <InputContainer>
                            <Ionicons name="paw-outline" size={20} color="#9ca3af" style={{ marginRight: 10 }} />
                            <Input
                                placeholder="Ej.: Rocky, Luna…"
                                value={nombre}
                                onChangeText={setNombre}
                                returnKeyType="next"
                            />
                        </InputContainer>
                    </FormSection>

                    <FormSection>
                        <Label>Raza (opcional)</Label>
                        <InputContainer>
                            <Ionicons name="leaf-outline" size={20} color="#9ca3af" style={{ marginRight: 10 }} />
                            <Input
                                placeholder="Ej.: Pug, Siamés…"
                                value={raza}
                                onChangeText={setRaza}
                                returnKeyType="next"
                            />
                        </InputContainer>
                    </FormSection>

                    <FormSection>
                        <Label>Fecha de nacimiento</Label>

                        <DatePressable onPress={openDatePicker}>
                            <InputContainer pointerEvents="none">
                                <Ionicons
                                    name="calendar-outline"
                                    size={20}
                                    color="#9ca3af"
                                    style={{ marginRight: 10 }}
                                />
                                <Input
                                    placeholder="Selecciona una fecha"
                                    value={fechaNacimiento}
                                    editable={false}
                                />
                                <Ionicons name="chevron-down" size={18} color="#9ca3af" />
                            </InputContainer>
                        </DatePressable>

                        {showDatePicker && (
                            <View style={{ marginTop: 10 }}>
                                <DateTimePicker
                                    value={fechaDate || new Date()}
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={onChangeDate}
                                    maximumDate={new Date()}
                                />
                            </View>
                        )}
                    </FormSection>

                    <FormSection>
                        <Label>Género</Label>
                        <PickerContainer>
                            <Picker
                                selectedValue={genero}
                                onValueChange={setGenero}
                                style={{ height: 52, width: '100%' }}
                            >
                                <Picker.Item label="Selecciona su género…" value="" />
                                <Picker.Item label="Macho" value="Macho" />
                                <Picker.Item label="Hembra" value="Hembra" />
                            </Picker>
                        </PickerContainer>
                    </FormSection>

                    {especie === 'canino' && (
                        <FormSection>
                            <CollarSection>
                                <CollarTitle>Vincular collar (opcional)</CollarTitle>

                                <InputContainer>
                                    <Ionicons
                                        name="hardware-chip-outline"
                                        size={20}
                                        color="#9ca3af"
                                        style={{ marginRight: 10 }}
                                    />
                                    <Input
                                        placeholder="Ingresa ID del collar"
                                        value={collarId}
                                        onChangeText={setCollarId}
                                        returnKeyType="done"
                                    />
                                </InputContainer>

                                <CollarInfo>Si no tienes un collar ahora, puedes vincularlo más adelante.</CollarInfo>
                            </CollarSection>
                        </FormSection>
                    )}

                    <SubmitButton onPress={handleRegistro} disabled={loading}>
                        <SubmitButtonGradient colors={['#5dc1b9', '#42a8a1']}>
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                                    <SubmitButtonText>Finalizar registro</SubmitButtonText>
                                </>
                            )}
                        </SubmitButtonGradient>
                    </SubmitButton>
                </ScreenContainer>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

export default RegistroMascotaScreen;
