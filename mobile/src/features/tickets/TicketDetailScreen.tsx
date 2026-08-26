import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView, 
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import type { AppStackParamList } from '../../app/navigation/RootNavigator';
import { getErrorMessage } from '../../core/api/apiError';
import {
  useAddCommentMutation,
  useAssignTicketMutation,
  useDeleteAttachmentMutation,
  useGetAttachmentsQuery,
  useGetCommentsQuery,
  useGetTechniciansQuery,
  useGetTicketQuery,
  useUpdateTicketMutation,
  useUpdateTicketStatusMutation,
  useUploadAttachmentMutation,
} from '../../core/api/apiSlice';
import { downloadAndShareAttachment } from '../../core/services/downloadAttachment';
import { useAppSelector } from '../../app/store';
import { Attachment, RoleName, TicketStatus } from '../../shared/types/models';
import { styles } from './TicketDetailScreen.styles';

type Props = NativeStackScreenProps<AppStackParamList, 'TicketDetail'>;

const ALL_STATUSES = Object.values(TicketStatus);

export function TicketDetailScreen({ route }: Props) {
  const { ticketId } = route.params;
  const currentUser = useAppSelector((state) => state.auth.user);
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const isStaff =
    currentUser?.role === RoleName.ADMIN || currentUser?.role === RoleName.TECHNICIAN;

  const { data: ticket, isLoading: loadingTicket, error: ticketError } =
    useGetTicketQuery(ticketId);
  const { data: comments, isLoading: loadingComments } = useGetCommentsQuery(ticketId);
  const { data: attachments, isLoading: loadingAttachments } =
    useGetAttachmentsQuery(ticketId);
  const { data: technicians } = useGetTechniciansQuery(undefined, { skip: !isStaff });

  const [updateTicket] = useUpdateTicketMutation();
  const [updateTicketStatus] = useUpdateTicketStatusMutation();
  const [assignTicket] = useAssignTicketMutation();
  const [addComment] = useAddCommentMutation();
  const [uploadAttachment] = useUploadAttachmentMutation();
  const [deleteAttachment] = useDeleteAttachmentMutation();

  const [commentBody, setCommentBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (loadingTicket) {
    return <ActivityIndicator style={styles.loading} />;
  }

  if (ticketError || !ticket) {
    return (
      <Text style={styles.error}>
        {getErrorMessage(ticketError as Parameters<typeof getErrorMessage>[0])}
      </Text>
    );
  }

  const changeStatus = async (status: TicketStatus) => {
    setActionError(null);

    try {
      await updateTicketStatus({
        id: ticketId,
        body: { status },
      }).unwrap();
    } catch (error) {
      setActionError(getErrorMessage(error as Parameters<typeof getErrorMessage>[0]));
    }
  };

  const assignTo = async (technicianId: string) => {
    setActionError(null);

    try {
      await assignTicket({
        id: ticketId,
        body: { technicianId },
      }).unwrap();
    } catch (error) {
      setActionError(getErrorMessage(error as Parameters<typeof getErrorMessage>[0]));
    }
  };

  const submitComment = async () => {
    if (!commentBody.trim()) return;
    setActionError(null);

    try {
      await addComment({
        ticketId,
        body: { comment: commentBody.trim() },
      }).unwrap();
      setCommentBody('');

    } catch (error) {
      setActionError(getErrorMessage(error as Parameters<typeof getErrorMessage>[0]));
    }
  };

  const pickAndUploadFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const asset = result.assets[0];
    setBusy(true);
    setActionError(null);

    try {
      await uploadAttachment({
        ticketId,
        file: {
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType ?? 'application/octet-stream',
        },
      }).unwrap();
    } catch (error) {
      setActionError(getErrorMessage(error as Parameters<typeof getErrorMessage>[0]));
    } finally {
      setBusy(false);
    }
  };

  const openAttachment = async (attachment: Attachment) => {
    setBusy(true);
    setActionError(null);

    try {
      await downloadAndShareAttachment(
        ticketId,
        attachment.id,
        attachment.originalName,
        accessToken,
      );
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not open the file.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteAttachment = (attachment: Attachment) => {
    Alert.alert('Delete attachment?', attachment.originalName, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => void deleteAttachment({ id: attachment.id, ticketId }),
      },
    ]);
  };

  const canDeleteAttachment = (attachment: Attachment) =>
    currentUser?.role === RoleName.ADMIN || attachment.uploadedById === currentUser?.id;

  const employeeCanEdit = !isStaff && ticket.status !== TicketStatus.CLOSED;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.reference}>{ticket.id}</Text>
      <Text style={styles.subject}>{ticket.title}</Text>
      <Text style={styles.meta}>
        {ticket.priority.toUpperCase()} · requested by{' '}
        {ticket.employee.firstName} {ticket.employee.lastName}
      </Text>
      <Text style={styles.meta}>
        Created {new Date(ticket.createdAt).toLocaleDateString()}
      </Text>
      <Text style={styles.description}>{ticket.description}</Text>

      {actionError && <Text style={styles.error}>{actionError}</Text>}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status: {ticket.status}</Text>
        
        <View style={styles.chipRow}>
          {isStaff &&
          ticket.status !== TicketStatus.CLOSED &&
          ticket.status !== TicketStatus.REJECTED && (
          <>
          {ticket.status === TicketStatus.IN_PROGRESS && (
            <TouchableOpacity
              style={styles.chip}
              onPress={() => void changeStatus(TicketStatus.RESOLVED)}
            >
              <Text style={styles.chipText}>Resolve ticket</Text>
            </TouchableOpacity>
          )}

          {ticket.status === TicketStatus.RESOLVED && (
            <TouchableOpacity
              style={styles.chip}
              onPress={() => void changeStatus(TicketStatus.CLOSED)}
            >
              <Text style={styles.chipText}>Close ticket</Text>
            </TouchableOpacity>
          )}
        </>
      )}

    {!isStaff &&
      employeeCanEdit &&
      ticket.status === TicketStatus.IN_PROGRESS && (
        <TouchableOpacity
          style={styles.chip}
          onPress={() => void changeStatus(TicketStatus.RESOLVED)}
        >
          <Text style={styles.chipText}>Resolve ticket</Text>
        </TouchableOpacity>
      )}
  </View>
</View>

      {isStaff && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Assignee:{' '}{ticket.technician? `${ticket.technician.firstName} ${ticket.technician.lastName}`
            : 'Unassigned'}
          </Text>
          <View style={styles.chipRow}>
            {technicians
              ?.filter((technician) => technician.id !== ticket.technicianId)
              .map((technician) => (
                <TouchableOpacity
                  key={technician.id}
                  style={styles.chip}
                  onPress={() => void assignTo(technician.id)}
                >
                  <Text style={styles.chipText}>
                    {technician.firstName} {technician.lastName}
                    </Text>
                </TouchableOpacity>
              ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Attachments</Text>
        {loadingAttachments ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={attachments ?? []}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ListEmptyComponent={<Text style={styles.empty}>No attachments yet.</Text>}
            renderItem={({ item }) => (
              <View style={styles.attachmentRow}>
                <TouchableOpacity style={styles.attachmentName} onPress={() => void openAttachment(item)}>
                  <Text style={styles.link}>{item.originalName}</Text>
                </TouchableOpacity>
                {canDeleteAttachment(item) && (
                  <TouchableOpacity onPress={() => confirmDeleteAttachment(item)}>
                    <Text style={styles.deleteText}>Delete</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          />
        )}
        <TouchableOpacity
          style={[styles.chip, styles.uploadChip]}
          onPress={() => void pickAndUploadFile()}
          disabled={busy}
        >
          <Text style={styles.chipText}>{busy ? 'Working…' : 'Upload file'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Comments</Text>
        {loadingComments ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={comments ?? []}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ListEmptyComponent={<Text style={styles.empty}>No comments yet.</Text>}
            renderItem={({ item }) => (
              <View style={styles.comment}>
                <View style={styles.commentHeader}>
                  <Text style={styles.commentAuthor}>
                    {item.user.firstName} {item.user.lastName}
                    </Text>
                    </View>
                    <Text style={styles.commentBody}>{item.comment}</Text>
                    </View>
                    )}
                    />
                    )}

        <TextInput
          style={styles.commentInput}
          placeholder="Add a comment…"
          multiline
          value={commentBody}
          onChangeText={setCommentBody}
        />
        <View style={styles.commentActions}>
          {isStaff && (
            <View style={styles.internalToggle}>

              <Text style={styles.internalToggleLabel}>Internal note</Text>
            </View>
          )}
          <TouchableOpacity style={styles.sendButton} onPress={() => void submitComment()}>
            <Text style={styles.sendButtonText}>Post</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
