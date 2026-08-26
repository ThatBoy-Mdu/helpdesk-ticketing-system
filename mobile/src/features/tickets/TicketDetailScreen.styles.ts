import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f5f7' },
  content: { padding: 16, gap: 4 },
  loading: { marginTop: 80 },
  error: { color: '#b91c1c', marginVertical: 8 },
  reference: { fontWeight: '700', color: '#4f46e5', fontSize: 13 },
  subject: { fontSize: 20, fontWeight: '700', marginTop: 2 },
  meta: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  description: { fontSize: 14, color: '#1f2937', marginTop: 10, lineHeight: 20 },

  section: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginTop: 16,
  },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 8, textTransform: 'capitalize' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: '#eef2ff',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  chipText: { color: '#4f46e5', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  uploadChip: { alignSelf: 'flex-start', marginTop: 10 },

  empty: { fontSize: 13, color: '#9ca3af' },

  attachmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  attachmentName: { flex: 1 },
  link: { color: '#4f46e5', fontSize: 13, textDecorationLine: 'underline' },
  deleteText: { color: '#b91c1c', fontSize: 12 },

  comment: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  commentInternal: { backgroundColor: '#fffbeb', borderRadius: 6, paddingHorizontal: 8 },
  commentHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  commentAuthor: { fontWeight: '600', fontSize: 12 },
  internalBadge: {
    fontSize: 10,
    color: '#92400e',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  commentBody: { fontSize: 13, marginTop: 2, color: '#1f2937' },

  commentInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    minHeight: 60,
    textAlignVertical: 'top',
    fontSize: 13,
  },
  commentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  internalToggle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  internalToggleLabel: { fontSize: 12, color: '#4b5563' },
  sendButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginLeft: 'auto',
  },
  sendButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
