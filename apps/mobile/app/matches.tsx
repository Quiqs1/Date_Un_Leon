import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMatches, type MatchItem } from '../src/api';

export default function MatchesScreen() {
  const router = useRouter();
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchMatches = useCallback(async () => {
    const token = await AsyncStorage.getItem('@auth_token');
    if (!token) {
      router.replace('/');
      return null;
    }
    return getMatches(token);
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const loadedMatches = await fetchMatches();
      if (loadedMatches) setMatches(loadedMatches);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudieron cargar tus matches.');
    } finally {
      setLoading(false);
    }
  }, [fetchMatches]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const loadedMatches = await fetchMatches();
        if (!cancelled && loadedMatches) setMatches(loadedMatches);
      } catch (error: unknown) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : 'No se pudieron cargar tus matches.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [fetchMatches]);

  const renderItem = ({ item }: { item: MatchItem }) => {
    const u = item.user;
    return (
      <View style={styles.card}>
        {u.foto ? (
          <Image source={{ uri: u.foto }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.noPhoto]}>
            <Ionicons name="person" size={40} color="#CCCCCC" />
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.name}>{`${u.nombre} ${u.apellidos}`}</Text>
          <Text style={styles.username}>@{u.username}</Text>
          <Text style={styles.career}>{u.carrera?.nombre ?? 'Sin carrera'}</Text>
          <View style={styles.chips}>
            {u.preferencias.map((p) => (
              <View key={p} style={styles.chip}>
                <Text style={styles.chipText}>{p}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Volver">
          <Ionicons name="arrow-back" size={30} color="#000" />
        </Pressable>
        <Text style={styles.title}>Mis matches</Text>
        <View style={{ width: 30 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#000000" style={{ marginTop: 40 }} />
      ) : errorMessage ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{errorMessage}</Text>
          <Pressable style={styles.retry} onPress={load}>
            <Text style={styles.retryText}>Reintentar</Text>
          </Pressable>
        </View>
      ) : matches.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={80} color="#000" />
          <Text style={styles.emptyTitle}>Aún no tienes matches</Text>
          <Text style={styles.emptyText}>Cuando alguien te devuelva el like, aparecerá aquí.</Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => String(m.id_match)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7A00' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: { fontSize: 24, fontWeight: '900', color: '#000' },
  list: { padding: 20, gap: 14 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    gap: 12,
  },
  photo: { width: 90, height: 112, borderRadius: 12 },
  noPhoto: { backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: '900', color: '#000' },
  username: { fontSize: 14, color: '#555', marginTop: 2 },
  career: { fontSize: 14, color: '#FF7A00', fontWeight: 'bold', marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { backgroundColor: '#000', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 14 },
  chipText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#000', marginTop: 12 },
  emptyText: { fontSize: 16, color: '#000', textAlign: 'center', marginTop: 8 },
  retry: { marginTop: 16, backgroundColor: '#000', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  retryText: { color: '#FFF', fontWeight: 'bold' },
});