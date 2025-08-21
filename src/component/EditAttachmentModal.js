import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useDispatch,useSelector } from 'react-redux';
import { updateAttachmentName } from '../redux/main/mainThunk';

const EditAttachmentModal = ({ visible, onClose, attachment, onUpdated, onRefresh }) => {
  const dispatch = useDispatch();
  const inputRef = useRef();
  const [newFileName, setNewFileName] = useState(attachment?.attachment_name || '');
  const [loading, setLoading] = useState(false);
  const { darkMode } = useSelector(state => state.auth);
  useEffect(() => {
    if (visible) {
      setNewFileName(attachment?.attachment_name || '');
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [visible, attachment]);

  const handleSave = async () => {
    const trimmedName = newFileName.trim();

    if (!trimmedName) {
      Toast.show({
        type: 'error',
        text1: 'File name cannot be empty',
      });
      return;
    }

    const isValid = /^[\w\-.\s]+$/.test(trimmedName);
    if (!isValid) {
      Toast.show({
        type: 'error',
        text1: 'Invalid name',
        text2: 'Only letters, numbers, -, _, . and spaces are allowed',
      });
      return;
    }

    if (trimmedName === attachment?.attachment_name) {
      Toast.show({
        type: 'info',
        text1: 'No changes detected',
      });
      return;
    }

    setLoading(true);
    try {
      const updated = await dispatch(
        updateAttachmentName({
          id: attachment.id,
          attachment_name: trimmedName,
        })
      ).unwrap();

      Toast.show({
        type: 'success',
        text1: 'Attachment name updated successfully',
      });

      onClose();
      onUpdated?.(updated);
      onRefresh?.(); // 👈 Refresh ticket details after save

    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Update failed',
        text2: err?.message || 'Please try again',
      });
    } finally {
      setLoading(false);
    }
  };
  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#666666',
  };
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { backgroundColor: currentStyles.backgroundColor }]}>
            <Text style={[styles.modalTitle,{color: currentStyles.textColor}]}>Edit File Name</Text>
            <TextInput
              ref={inputRef}
              value={newFileName}
              onChangeText={setNewFileName}
              style={[styles.modalInput, { color: currentStyles.textColor, borderColor: currentStyles.textColor }]}
              placeholder="Enter new file name"
              autoCorrect={false}
              autoCapitalize="none"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={handleSave}
                style={[
                  styles.saveButton,
                  (!newFileName.trim() || loading) && { backgroundColor: '#aaa' },
                ]}
                disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={{ color: '#fff' }}>Save</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                <Text style={{ color: currentStyles.textColor }}>Cancel</Text>
              </TouchableOpacity>
              
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default EditAttachmentModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',

    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    width: '45%',
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#00133F',
    color: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    width: '45%',
    alignItems: 'center',
  },
});
