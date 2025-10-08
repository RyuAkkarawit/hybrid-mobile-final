import React, { useCallback, useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Alert, Image } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { api } from '../api/client';

export default function ClassMembersScreen() {
  const { token, user } = useContext(AuthContext);
  const [year, setYear] = useState('');
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const y = user?.education?.enrollmentYear;
    if (y) setYear(String(y));
  }, [user]);

  const load = useCallback(async (y) => {
    if (!token) return;
    if (!y) return Alert.alert('กรุณาระบุปีที่เข้าศึกษา');
    setLoading(true);
    try {
      const res = await api.getClassMembers(token, y);
      // โครงสร้างคาดว่า { data: [] }
      setMembers(res?.data || []);
    } catch (e) {
      Alert.alert('โหลดรายการไม่สำเร็จ', e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const onSearch = () => load(year.trim());

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <TextInput
          style={styles.input}
          placeholder="ปีที่เข้าศึกษา (เช่น 2023)"
          keyboardType="numeric"
          value={year}
          onChangeText={setYear}
        />
        <TouchableOpacity style={styles.btn} onPress={onSearch}>
          <Text style={styles.btnText}>ค้นหา</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.center}><ActivityIndicator /></View>
      ) : (
        <FlatList
          data={members}
          keyExtractor={(it, idx) => it?._id || String(idx)}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24 }}
          renderItem={({ item }) => <MemberItem item={item} />}
          ListEmptyComponent={<Text style={styles.empty}>ไม่พบสมาชิกในชั้นปีนี้</Text>}
        />
      )}
    </View>
  );
}

function MemberItem({ item }) {
  const name = [item?.firstname, item?.lastname].filter(Boolean).join(' ') || item?.email || 'ไม่ทราบชื่อ';
  const email = item?.email || '';
  const imageUri = item?.image ? (item.image.startsWith('http') ? item.image : `${item.image}`) : null;
  return (
    <View style={styles.card}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]} />
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{name}</Text>
        {!!email && <Text style={styles.email}>{email}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 12 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, marginBottom: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  btn: { backgroundColor: '#2563eb', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', paddingHorizontal: 12, paddingVertical: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e5e7eb' },
  avatarFallback: { backgroundColor: '#e5e7eb' },
  name: { fontSize: 15, fontWeight: '600' },
  email: { color: '#6b7280', marginTop: 2 },
});

