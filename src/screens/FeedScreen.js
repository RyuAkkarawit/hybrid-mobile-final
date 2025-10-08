import React, { useContext, useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import { api } from '../api/client';
import StatusItem from '../components/StatusItem';

export default function FeedScreen() {
  const { token, user, signOut } = useContext(AuthContext);
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statuses, setStatuses] = useState([]);
  const [content, setContent] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    const res = await api.getStatuses(token);
    setStatuses(res?.data || []);
  }, [token]);

  useEffect(() => {
    (async () => {
      try {
        await load();
      } catch (e) {
        Alert.alert('โหลดฟีดไม่สำเร็จ', e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try { await load(); } finally { setRefreshing(false); }
  }, [load]);

  const onPost = useCallback(async () => {
    if (!content.trim()) return;
    try {
      await api.createStatus(token, content.trim());
      setContent('');
      await load();
    } catch (e) {
      Alert.alert('โพสต์ไม่สำเร็จ', e.message);
    }
  }, [token, content, load]);

  if (!token) {
    return (
      <View style={styles.center}> 
        <Text>ยังไม่ได้เข้าสู่ระบบ</Text>
      </View>
    );
  }

  if (loading) return <View style={styles.center}><ActivityIndicator /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ฟีดสถานะ</Text>
        <View style={{flex:1}} />
        <TouchableOpacity onPress={() => navigation.navigate('ClassMembers')} style={styles.classBtn}>
          <Text style={{color:'#111827', fontWeight:'700'}}>ชั้นปี</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={signOut} style={styles.outBtn}><Text style={{color:'#fff'}}>ออก</Text></TouchableOpacity>
      </View>
      <View style={styles.postBox}>
        <TextInput
          style={styles.postInput}
          placeholder={`กำลังคิดอะไรอยู่${user?.firstname ? ' ' + user.firstname : ''}?`}
          value={content}
          onChangeText={setContent}
          multiline
        />
        <TouchableOpacity style={styles.postBtn} onPress={onPost}>
          <Text style={styles.postBtnText}>โพสต์</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={statuses}
        keyExtractor={(it) => it._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <StatusItem item={item} onChanged={load} />
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#666' }}>ยังไม่มีโพสต์</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { paddingTop: 48, paddingHorizontal: 12, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: '#111827' },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  classBtn: { backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginRight: 8 },
  outBtn: { backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  postBox: { backgroundColor: '#fff', margin: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#eee' },
  postInput: { minHeight: 60, textAlignVertical: 'top' },
  postBtn: { alignSelf: 'flex-end', backgroundColor: '#2563eb', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, marginTop: 8 },
  postBtnText: { color: '#fff', fontWeight: '700' },
});
