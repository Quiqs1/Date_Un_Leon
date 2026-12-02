
import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { register as registerUser } from '../src/api';

const CARRERAS = [
  'Administración y Dirección de Empresas',
  'Finanzas y Contaduría Pública',
  'Mercadotecnia Estratégica',
  'Negocios Internacionales',
  'Ingeniería Civil',
  'Ingeniería Industrial para la Dirección',
  'Ingeniería Biomédica',
  'Ingeniería Mecatrónica',
  'Ingeniería en Tecnologías de la Información y Negocios Digitales',
  'Diseño Multimedia',
  'Diseño Industrial',
  'Diseño de Moda e Innovación',
  'Diseño Gráfico',
  'Médico Cirujano',
  'Psicología',
  'Derecho',
  'Comunicación',
];

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [career, setCareer] = useState('');
  const [careerModalVisible, setCareerModalVisible] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const router = useRouter();

  const showAlert = (title: string, message: string) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertVisible(true);
  };

  const handleRegister = async () => {
    const [nombre, ...apellidos] = name.trim().split(/\s+/);
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();

    if (
      !nombre ||
      apellidos.length === 0 ||
      !normalizedUsername ||
      !normalizedEmail ||
      !password ||
      !phone ||
      !career
    ) {
      showAlert(
        'Campos incompletos',
        'Ingresa nombre y apellido, además de completar todos los campos.',
      );
      return;
    }

    if (!normalizedEmail.endsWith('@anahuac.mx')) {
      showAlert(
        'Correo inválido',
        'Debes usar tu correo institucional (@anahuac.mx).',
      );
      return;
    }

    if (password.length < 6) {
      showAlert(
        'Contraseña débil',
        'La contraseña debe tener al menos 6 caracteres.',
      );
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      showAlert(
        'Teléfono inválido',
        'Ingresa un número de teléfono de 10 dígitos.',
      );
      return;
    }

    try {
      const session = await registerUser({
        nombre,
        apellidos: apellidos.join(' '),
        username: normalizedUsername,
        correo: normalizedEmail,
        password,
        celular: phone,
        carrera: career,
      });

      try {
        await AsyncStorage.setItem('@access_token', session.accessToken);
      } catch {
        showAlert(
          'Cuenta creada',
          'No se pudo guardar la sesión en este dispositivo. Vuelve al inicio e inicia sesión.',
        );
        return;
      }

      router.replace('/home');
    } catch (error) {
      showAlert(
        'No se pudo crear la cuenta',
        error instanceof Error ? error.message : 'Ocurrió un error inesperado.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Crea tu cuenta</Text>
          <Text style={styles.subtitle}>Únete a la manada</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Nombre y apellidos"
            placeholderTextColor="#666"
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={styles.input}
            placeholder="Nombre de usuario (ej. leon_anahuac)"
            placeholderTextColor="#666"
            value={username}
            onChangeText={(text) => setUsername(text.toLowerCase())}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Tu correo@anahuac.mx"
            placeholderTextColor="#666"
            value={email}
            onChangeText={(text) => setEmail(text.toLowerCase())}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            placeholderTextColor="#666"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TextInput
            style={styles.input}
            placeholder="Número de teléfono"
            placeholderTextColor="#666"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />

          <Pressable
            style={styles.input}
            onPress={() => setCareerModalVisible(true)}
          >
            <Text style={{ color: career ? '#000000' : '#666', fontSize: 16 }}>
              {career || 'Selecciona tu carrera'}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.buttonPrimary,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleRegister}
          >
            <Text style={styles.buttonText}>Registrarme</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              styles.buttonSecondary,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Volver al Inicio</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={careerModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setCareerModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecciona tu Carrera</Text>
            <FlatList
              data={CARRERAS}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.careerItem}
                  onPress={() => {
                    setCareer(item);
                    setCareerModalVisible(false);
                  }}
                >
                  <Text style={styles.careerText}>{item}</Text>
                </Pressable>
              )}
            />
            <Pressable
              style={styles.closeButton}
              onPress={() => setCareerModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={alertVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.alertCard}>
            <Text style={styles.alertIcon}>⚠️</Text>
            <Text style={styles.alertTitle}>{alertTitle}</Text>
            <Text style={styles.alertMessage}>{alertMessage}</Text>
            <Pressable
              style={styles.alertButton}
              onPress={() => setAlertVisible(false)}
            >
              <Text style={styles.closeButtonText}>Entendido</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7A00' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { marginBottom: 30, alignItems: 'center' },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#000000',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#000000',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
  form: { width: '100%' },
  input: {
    backgroundColor: '#FFFFFF',
    color: '#000000',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    justifyContent: 'center',
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  buttonPrimary: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonSecondary: { borderWidth: 2, borderColor: '#000000' },
  buttonPressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  buttonText: { color: '#000000', fontSize: 16, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
    textAlign: 'center',
  },
  careerItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  careerText: { fontSize: 16, color: '#333333' },
  closeButton: {
    marginTop: 16,
    backgroundColor: '#FF7A00',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  closeButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  alertCard: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  alertIcon: { fontSize: 50, marginBottom: 10 },
  alertTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  alertButton: {
    backgroundColor: '#FF7A00',
    width: '100%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
});
