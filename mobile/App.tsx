import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Provider } from 'react-redux';
import { StatusBar } from 'expo-status-bar';

import { RootNavigator } from './src/app/navigation/RootNavigator';
import { bootstrapSession } from './src/app/store/authSlice';
import { store, useAppDispatch, useAppSelector } from './src/app/store';

function Root() {
  const dispatch = useAppDispatch();
  const bootstrapping = useAppSelector((state) => state.auth.bootstrapping);

  useEffect(() => {
    void dispatch(bootstrapSession());
  }, [dispatch]);

  if (bootstrapping) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <RootNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <Root />
      <StatusBar style="auto" />
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});
