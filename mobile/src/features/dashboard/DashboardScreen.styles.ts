import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f5f7' },
  content: { padding: 16 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 12, color: '#6b7280', marginTop: 2, textTransform: 'capitalize' },
  loading: { marginTop: 40 },
  error: { color: '#b91c1c', marginTop: 16 },

  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  tile: {
    flexBasis: '30%',
    flexGrow: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  tileValue: { fontSize: 22, fontWeight: '700', color: '#1f2937' },
  tileValueWarn: { color: '#b45309' },
  tileLabel: { fontSize: 11, color: '#6b7280', marginTop: 2 },

  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  section: {
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
  },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  workloadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  workloadName: { fontSize: 13, color: '#1f2937' },
  workloadCount: { fontSize: 13, color: '#6b7280' },

  notificationButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 18,
  },

  notificationButtonText: {
    color: '#4f46e5',
    fontSize: 16,
    fontWeight: '600',
  },
});
