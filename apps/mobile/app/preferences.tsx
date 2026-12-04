import React, { useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updatePreferences } from '../src/api';
import { OPCIONES } from '../src/constants';

export default function PreferencesScreen() {
  const router = useRouter();
  const [busco, setBusco] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggle = (item: string) =>
    setBusco((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const handleSave = async () => {
    if (busco.length === 0) {
      Alert.alert('Elige al menos una', 'Selecciona qué buscas en la manada.');
      return;
    }
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
      await updatePreferences(token, busco);
      router.replace('/home');
    } catch (error) {
      Alert.alert('No se pudo guardar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>¿Qué buscas?</Text>
        <Text style={styles.subtitle}>Puedes elegir más de una opción</Text>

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

        <Pressable style={[styles.saveButton, saving && styles.disabled]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveText}>{saving ? 'Guardando...' : 'Guardar y entrar'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7A00' },
  content: { padding: 24, paddingBottom: 48, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '900', color: '#000', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#000', textAlign: 'center', marginTop: 8, marginBottom: 24 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  chip: { backgroundColor: '#FFFFFF', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 24, borderWidth: 2, borderColor: '#FFFFFF' },
  chipSelected: { backgroundColor: '#000000', borderColor: '#000000' },
  chipText: { color: '#000', fontSize: 15, fontWeight: '600' },
  chipTextSelected: { color: '#FFFFFF' },
  saveButton: { backgroundColor: '#000000', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 36 },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  disabled: { opacity: 0.5 },
});