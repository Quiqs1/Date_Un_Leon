import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { getProfile, type UserProfile } from '../src/api';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const token = await AsyncStorage.getItem('@access_token');
        if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
        const result = await getProfile(token);
        if (active) setProfile(result);
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : 'No se pudo cargar el perfil.',
          );
        }
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Mi perfil</Text>
        {profile ? (
          <View style={styles.card}>
            <Text style={styles.name}>{`${profile.nombre} ${profile.apellidos}`}</Text>
            <Text style={styles.detail}>@{profile.username}</Text>
            <Text style={styles.detail}>{profile.correo}</Text>
            <Text style={styles.detail}>{profile.celular ?? 'Sin teléfono'}</Text>
            <Text style={styles.detail}>
              {profile.carrera?.nombre ?? 'Sin carrera'}
            </Text>
          </View>
        ) : errorMessage ? (
          <Text style={styles.error}>{errorMessage}</Text>
        ) : (
          <ActivityIndicator size="large" color="#000000" />
        )}
        <Pressable
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Volver</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7A00' },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 32, fontWeight: '900', textAlign: 'center', marginBottom: 24 },
  card: { backgroundColor: '#FFFFFF', padding: 24, borderRadius: 16 },
  name: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  detail: { color: '#333333', fontSize: 16, marginBottom: 10 },
  error: { color: '#7A0000', fontSize: 16, textAlign: 'center' },
  button: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { color: '#000000', fontSize: 16, fontWeight: 'bold' },
});
