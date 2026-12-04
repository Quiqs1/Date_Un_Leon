import React, { useState } from 'react';
import { Alert, Image, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { uploadPhoto } from '../src/api';

export default function PhotoScreen() {
  const router = useRouter();
  const [uri, setUri] = useState<string | null>(null);
  const [base64, setBase64] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleResult = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;
    setUri(result.assets[0].uri);
    setBase64(result.assets[0].base64 ?? null);
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso necesario', 'Permite el acceso a tus fotos para continuar.');
      return;
    }
    handleResult(
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.3,
        base64: true,
      }),
    );
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso necesario', 'Permite el acceso a la cámara para tomar tu foto.');
      return;
    }
    handleResult(
      await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.3,
        base64: true,
      }),
    );
  };

  const handleContinue = async () => {
    if (!base64) return;
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
      await uploadPhoto(token, `data:image/jpeg;base64,${base64}`);
      router.replace('/preferences');
    } catch (error) {
      Alert.alert('No se pudo subir la foto', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Agrega tu foto</Text>
        <Text style={styles.subtitle}>Así te verán tus compañeros</Text>

        <View style={styles.preview}>
          {uri ? (
            <Image source={{ uri }} style={styles.image} />
          ) : (
            <Ionicons name="person-circle-outline" size={140} color="#CCCCCC" />
          )}
        </View>

        <Pressable style={[styles.button, styles.secondary]} onPress={pickFromGallery}>
          <Text style={styles.buttonText}>Elegir de la galería</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.secondary]} onPress={takePhoto}>
          <Text style={styles.buttonText}>Tomar foto</Text>
        </Pressable>

        <Pressable
          style={[styles.button, styles.primary, (!base64 || saving) && styles.disabled]}
          onPress={handleContinue}
          disabled={!base64 || saving}
        >
          <Text style={styles.primaryText}>{saving ? 'Subiendo...' : 'Continuar'}</Text>
        </Pressable>
        <Pressable onPress={() => router.replace('/preferences')}>
          <Text style={styles.skip}>Omitir por ahora</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7A00' },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 32, fontWeight: '900', color: '#000', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#000', textAlign: 'center', marginTop: 8, marginBottom: 20 },
  preview: {
    width: 200,
    height: 250,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  image: { width: '100%', height: '100%' },
  button: { padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  secondary: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#000' },
  primary: { backgroundColor: '#000000' },
  disabled: { opacity: 0.4 },
  buttonText: { color: '#000', fontSize: 16, fontWeight: 'bold' },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  skip: { color: '#000', textAlign: 'center', fontSize: 15, marginTop: 8, textDecorationLine: 'underline' },
});