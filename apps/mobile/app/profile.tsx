import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getProfile, updatePhone, updatePreferences, uploadPhoto, type UserProfile } from '../src/api';
import { OPCIONES } from '../src/constants';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [busco, setBusco] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const token = await AsyncStorage.getItem('@auth_token');
        if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
        const result = await getProfile(token);
        if (active) {
          setProfile(result);
          setPhone(result.celular ?? '');
          setPhotoUri(result.foto ?? null);
          setBusco(result.preferencias ?? []);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : 'No se pudo cargar el perfil.');
        }
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const savePhoto = async (base64: string) => {
    const dataUri = `data:image/jpeg;base64,${base64}`;
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
      await uploadPhoto(token, dataUri);
      setPhotoUri(dataUri);
    } catch (error) {
      Alert.alert('No se pudo subir la foto', error instanceof Error ? error.message : 'Intenta de nuevo.');
    }
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso necesario', 'Permite el acceso a tus fotos para continuar.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.3,
      base64: true,
    });
    const base64 = !result.canceled ? result.assets[0].base64 : null;
    if (base64) await savePhoto(base64);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso necesario', 'Permite el acceso a la cámara para tomar tu foto.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.3,
      base64: true,
    });
    const base64 = !result.canceled ? result.assets[0].base64 : null;
    if (base64) await savePhoto(base64);
  };

  const changePhoto = () => {
    Alert.alert('Foto de perfil', 'Elige una opción', [
      { text: 'Galería', onPress: () => void pickFromGallery() },
      { text: 'Cámara', onPress: () => void takePhoto() },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const toggle = (item: string) =>
    setBusco((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const handleSave = async () => {
    if (!profile) return;

    if (!/^\d{10}$/.test(phone)) {
      Alert.alert('Teléfono inválido', 'Ingresa un número de teléfono de 10 dígitos.');
      return;
    }
    if (busco.length === 0) {
      Alert.alert('Elige al menos una', 'Selecciona qué buscas en la manada.');
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');

      if (phone !== (profile.celular ?? '')) {
        const updated = await updatePhone(token, phone);
        setProfile(updated);
        setPhone(updated.celular ?? phone);
      }
      await updatePreferences(token, busco);

      Alert.alert('Listo', 'Tus cambios se guardaron.');
    } catch (error) {
      Alert.alert('No se pudo guardar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mi perfil</Text>

        <Pressable style={styles.photoWrapper} onPress={changePhoto} accessibilityLabel="Cambiar foto">
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <Ionicons name="person-circle-outline" size={120} color="#CCCCCC" />
          )}
        </Pressable>
        <Pressable onPress={changePhoto}>
          <Text style={styles.changePhoto}>{photoUri ? 'Cambiar foto' : 'Agregar foto'}</Text>
        </Pressable>

        {profile ? (
          <>
            <View style={styles.card}>
              <Text style={styles.name}>{`${profile.nombre} ${profile.apellidos}`}</Text>
              <Text style={styles.detail}>@{profile.username}</Text>
              <Text style={styles.detail}>{profile.carrera?.nombre ?? 'Sin carrera'}</Text>

              <Text style={styles.label}>Correo (no se puede cambiar)</Text>
              <View style={[styles.input, styles.inputLocked]}>
                <Text style={styles.lockedText}>{profile.correo}</Text>
              </View>

              <Text style={styles.label}>Teléfono</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={(text) => setPhone(text.replace(/\D/g, ''))}
                keyboardType="phone-pad"
                maxLength={10}
                placeholder="10 dígitos"
                placeholderTextColor="#666"
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>¿Qué buscas?</Text>
              <View style={styles.row}>
                {OPCIONES.map((o) => {
                  const selected = busco.includes(o);
                  return (
                    <Pressable
                      key={o}
                      style={[styles.chip, selected && styles.chipSelected]}
                      onPress={() => toggle(o)}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{o}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              style={[styles.saveButton, saving && styles.disabled]}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.saveText}>{saving ? 'Guardando...' : 'Guardar cambios'}</Text>
            </Pressable>
          </>
        ) : errorMessage ? (
          <Text style={styles.error}>{errorMessage}</Text>
        ) : (
          <ActivityIndicator size="large" color="#000000" />
        )}

        <Pressable style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Volver</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7A00' },
  content: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 32, fontWeight: '900', textAlign: 'center', marginBottom: 16 },
  photoWrapper: {
    width: 140,
    height: 175,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: { width: '100%', height: '100%' },
  changePhoto: {
    color: '#000000',
    textAlign: 'center',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    marginTop: 8,
    marginBottom: 16,
  },
  card: { backgroundColor: '#FFFFFF', padding: 20, borderRadius: 16, marginBottom: 16 },
  name: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  detail: { color: '#333333', fontSize: 16, marginBottom: 6 },
  label: { color: '#555555', fontSize: 14, fontWeight: '600', marginTop: 14, marginBottom: 6 },
  input: { backgroundColor: '#F3F3F3', color: '#000000', padding: 14, borderRadius: 10, fontSize: 16 },
  inputLocked: { backgroundColor: '#E6E6E6' },
  lockedText: { color: '#777777', fontSize: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#DDDDDD',
  },
  chipSelected: { backgroundColor: '#000000', borderColor: '#000000' },
  chipText: { color: '#000000', fontSize: 14, fontWeight: '600' },
  chipTextSelected: { color: '#FFFFFF' },
  saveButton: { backgroundColor: '#000000', padding: 16, borderRadius: 12, alignItems: 'center' },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  disabled: { opacity: 0.5 },
  error: { color: '#7A0000', fontSize: 16, textAlign: 'center' },
  button: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#000000', fontSize: 16, fontWeight: 'bold' },
});