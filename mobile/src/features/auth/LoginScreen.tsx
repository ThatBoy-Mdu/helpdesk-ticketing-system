import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { getErrorMessage } from '../../core/api/apiError';
import { useLoginMutation } from '../../core/api/apiSlice';
import { credentialsSet } from '../../app/store/authSlice';
import { useAppDispatch } from '../../app/store';
import { persistSession } from '../../core/services/secureStorage';
import { LoginFormValues, loginSchema } from './authSchemas';
import { styles } from './LoginScreen.styles';

export function LoginScreen() {
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Zod + react-hook-form only ever validate shape (is it an email, is it
  // non-empty) — "wrong password" can only come back from the server, so this
  // Promise-rejection try/catch is still needed alongside the form validation.
  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);

    try {
      const session = await login(values).unwrap();
      dispatch(credentialsSet(session));
      await persistSession(session);
    } catch (error) {
      setSubmitError(getErrorMessage(error as Parameters<typeof getErrorMessage>[0]));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>HelpDesk Technician</Text>

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
          />
        )}
      />
      {errors.email && <Text style={styles.fieldError}>{errors.email.message}</Text>}

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
          />
        )}
      />
      {errors.password && (
        <Text style={styles.fieldError}>{errors.password.message}</Text>
      )}

      {submitError && <Text style={styles.error}>{submitError}</Text>}

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign in</Text>
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
