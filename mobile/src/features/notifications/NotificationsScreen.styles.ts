import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f8',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  loading: {
    flex: 1,
  },

  error: {
    margin: 20,
    color: '#b42318',
    fontSize: 16,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: '700',
  },

  markAll: {
    color: '#4f46e5',
    fontSize: 15,
    fontWeight: '600',
  },

  empty: {
    marginTop: 40,
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 16,
  },

  notification: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  unreadNotification: {
    borderLeftWidth: 5,
    borderLeftColor: '#4f46e5',
  },

  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  notificationTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
  },

  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4f46e5',
    marginLeft: 10,
  },

  message: {
    marginTop: 8,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },

  date: {
    marginTop: 12,
    fontSize: 12,
    color: '#6b7280',
  },
});