import React, { useContext, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { api } from '../api/client';

export default function StatusItem({ item, onChanged }) {
  const { token, user } = useContext(AuthContext);
  const [commentText, setCommentText] = useState('');
  const likeList = Array.isArray(item.like) ? item.like : [];
  const comments = Array.isArray(item.comment) ? item.comment : [];

  const liked = useMemo(() => {
    const uid = user?._id;
    if (!uid) return false;
    return likeList.some((l) => l?._id === uid || l?.userId === uid);
  }, [likeList, user]);

  const likeCount = likeList.length || 0;

  const onLikeToggle = async () => {
    if (!token) return;
    if (liked) {
      await api.unlike(token, item._id);
    } else {
      await api.like(token, item._id);
    }
    onChanged?.();
  };

  const onAddComment = async () => {
    if (!token || !commentText.trim()) return;
    await api.comment(token, item._id, commentText.trim());
    setCommentText('');
    onChanged?.();
  };

  return (
    <View style={styles.card}>
      <Text style={styles.author}>{item?.createdBy?.email || 'unknown'}</Text>
      <Text style={styles.content}>{item?.content}</Text>
      <View style={styles.row}>
        <TouchableOpacity onPress={onLikeToggle} style={[styles.pill, liked ? styles.pillActive : null]}>
          <Text style={[styles.pillText, liked ? styles.pillTextActive : null]}>{liked ? 'Unlike' : 'Like'}</Text>
        </TouchableOpacity>
        <Text style={styles.meta}>{likeCount} likes</Text>
      </View>
      {!!comments?.length && (
        <View style={styles.comments}>
          {comments.slice(0, 3).map((c, idx) => (
            <Text key={idx} style={styles.comment}>
              {(c?.createdBy?.email || '') + (c?.content ? ': ' + c.content : '')}
            </Text>
          ))}
          {comments.length > 3 && <Text style={styles.more}>... และอีก {comments.length - 3} ความคิดเห็น</Text>}
        </View>
      )}
      <View style={styles.commentRow}>
        <TextInput
          style={styles.commentInput}
          placeholder="เขียนความคิดเห็น"
          value={commentText}
          onChangeText={setCommentText}
        />
        <TouchableOpacity onPress={onAddComment} style={styles.sendBtn}>
          <Text style={styles.sendText}>ส่ง</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#eee' },
  author: { fontSize: 12, color: '#666', marginBottom: 6 },
  content: { fontSize: 16, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: '#ddd' },
  pillActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  pillText: { color: '#111' },
  pillTextActive: { color: '#fff' },
  meta: { marginLeft: 8, color: '#666' },
  comments: { marginTop: 8 },
  comment: { fontSize: 13, color: '#333', marginBottom: 2 },
  more: { fontSize: 12, color: '#666' },
  commentRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  commentInput: { flex: 1, borderWidth: 1, borderColor: '#eee', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  sendBtn: { paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#111827', borderRadius: 8 },
  sendText: { color: '#fff', fontWeight: '700' },
});

