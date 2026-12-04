import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDiscoverUsers, likeUser, type DiscoverUser } from '../src/api';

export default function HomeScreen() {
  const router = useRouter();
  const [users, setUsers] = useState<DiscoverUser[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchUsers = useCallback(async () => {
    const token = await AsyncStorage.getItem('@auth_token');
    if (!token) {
      router.replace('/');
      return null;
    }
    return getDiscoverUsers(token);
  }, [router]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const loadedUsers = await fetchUsers();
      if (loadedUsers) {
        setUsers(loadedUsers);
        setIndex(0);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudieron cargar los perfiles.');
    } finally {
      setLoading(false);
    }
  }, [fetchUsers]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const loadedUsers = await fetchUsers();
        if (!cancelled && loadedUsers) {
          setUsers(loadedUsers);
          setIndex(0);
        }
      } catch (error: unknown) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : 'No se pudieron cargar los perfiles.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [fetchUsers]);

  const current = users[index];

  const handleLike = async () => {
    if (!current || busy) return;
    setBusy(true);
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (!token) {
        router.replace('/');
        return;
      }
      const matched = await likeUser(token, current.id_user);
      setIndex((i) => i + 1);
      if (matched) {
        Alert.alert('¡Es un match! 🦁', `Tú y ${current.nombre} se gustaron.`, [
          { text: 'Ver matches', onPress: () => router.push('/matches') },
          { text: 'Seguir' },
        ]);
      }
    } catch (error) {
      Alert.alert('No se pudo dar like', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const handleNope = () => {
    if (!current) return;
    setIndex((i) => i + 1);
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('@auth_token');
      router.replace('/');
    } catch {
      Alert.alert('Error', 'No se pudo cerrar la sesión en este dispositivo.');
    }
  };

  const renderContent = () => {
    if (loading) return <ActivityIndicator size="large" color="#000000" />;

    if (errorMessage) {
      return (
        <View style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={80} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>Algo salió mal</Text>
          <Text style={styles.emptyText}>{errorMessage}</Text>
          <Pressable style={styles.retryButton} onPress={loadUsers}>
            <Text style={styles.retryText}>Reintentar</Text>
          </Pressable>
        </View>
      );
    }

    if (!current) {
      return (
        <View style={styles.emptyCard}>
          <Ionicons name="people-outline" size={80} color="#CCCCCC" />
          <Text style={styles.emptyTitle}>
            {users.length === 0 ? 'Aún no hay perfiles' : 'Ya viste a todos'}
          </Text>
          <Text style={styles.emptyText}>
            {users.length === 0
              ? 'Aquí aparecerán las tarjetas de tus compañeros. ¡Invita a tus amigos a unirse!'
              : 'Vuelve más tarde para ver nuevos perfiles.'}
          </Text>
          <Pressable style={styles.retryButton} onPress={loadUsers}>
            <Text style={styles.retryText}>Actualizar</Text>
          </Pressable>
        </View>
      );
    }

    const preferencias = Array.isArray(current.preferencias) ? current.preferencias : [];

    return (
      <View style={styles.profileCard}>
        <ScrollView contentContainerStyle={styles.profileScroll} showsVerticalScrollIndicator={false}>
          {current.foto ? (
            <Image source={{ uri: current.foto }} style={styles.cardPhoto} />
          ) : (
            <Ionicons name="person-circle" size={140} color="#FF7A00" />
          )}
          <Text style={styles.profileName}>{`${current.nombre} ${current.apellidos}`}</Text>
          <Text style={styles.profileUsername}>@{current.username}</Text>
          <Text style={styles.profileCareer}>{current.carrera?.nombre ?? 'Sin carrera'}</Text>
          <View style={styles.chips}>
            {preferencias.map((p, idx) => (
              <View key={`${p}-${idx}`} style={styles.chip}>
                <Text style={styles.chipText}>{p}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Date A Lion 🦁</Text>
        <View style={styles.headerIcons}>
          <Pressable onPress={() => router.push('/matches')} style={styles.iconButton} accessibilityLabel="Ver matches">
            <Ionicons name="heart-circle-outline" size={32} color="#000" />
          </Pressable>
          <Pressable onPress={() => router.push('/profile')} style={styles.iconButton} accessibilityLabel="Ver perfil">
            <Ionicons name="person-circle-outline" size={32} color="#000" />
          </Pressable>
          <Pressable onPress={handleLogout} style={styles.iconButton} accessibilityLabel="Cerrar sesión">
            <Ionicons name="log-out-outline" size={32} color="#000" />
          </Pressable>
        </View>
      </View>

      <View style={styles.content}>{renderContent()}</View>

      <View style={styles.actionsContainer}>
        <Pressable
          style={({ pressed }) => [styles.actionButton, styles.buttonNope, pressed && styles.buttonPressed]}
          onPress={handleNope}
          disabled={!current || busy}
          accessibilityLabel="Descartar perfil"
        >
          <Ionicons name="close" size={40} color="#FF3B30" />
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.actionButton, styles.buttonLike, pressed && styles.buttonPressed]}
          onPress={handleLike}
          disabled={!current || busy}
          accessibilityLabel="Dar Like"
        >
          <Ionicons name="heart" size={40} color="#34C759" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const cardShadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 5,
  elevation: 5,
} as const;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FF7A00' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  logo: { fontSize: 22, fontWeight: '900', color: '#000000' },
  headerIcons: { flexDirection: 'row', gap: 6 },
  iconButton: { padding: 4 },
  content: { flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center' },
  emptyCard: {
    width: '100%',
    height: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    ...cardShadow,
  },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#333333', marginTop: 20, marginBottom: 10, textAlign: 'center' },
  emptyText: { fontSize: 16, color: '#888888', textAlign: 'center', lineHeight: 24 },
  retryButton: { marginTop: 20, backgroundColor: '#FF7A00', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  retryText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  profileCard: {
    width: '100%',
    height: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    ...cardShadow,
  },
  profileScroll: { alignItems: 'center', padding: 24 },
  cardPhoto: { width: 200, height: 250, borderRadius: 16 },
  profileName: { fontSize: 26, fontWeight: '900', color: '#000000', marginTop: 16, textAlign: 'center' },
  profileUsername: { fontSize: 18, color: '#555555', marginTop: 6 },
  profileCareer: { fontSize: 16, color: '#FF7A00', fontWeight: 'bold', marginTop: 12, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'center' },
  chip: { backgroundColor: '#000', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16 },
  chipText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-evenly', paddingBottom: 40, paddingTop: 10 },
  actionButton: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  buttonNope: { borderWidth: 2, borderColor: '#FF3B30' },
  buttonLike: { borderWidth: 2, borderColor: '#34C759' },
  buttonPressed: { transform: [{ scale: 0.9 }], opacity: 0.8 },
});