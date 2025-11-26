import React, { useState } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';

interface OptionModalProps {
  visible: boolean;
  onClose: () => void;
  options: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    action: () => void;
    color?: string;
  }[];
  title?: string;
}

export function OptionModal({ visible, onClose, options, title }: OptionModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.content}>
          {title && <ThemedText style={styles.title}>{title}</ThemedText>}
          {options.map((opt, index) => (
            <TouchableOpacity
              key={index}
              style={styles.option}
              onPress={() => {
                opt.action();
                onClose();
              }}
            >
              <Ionicons name={opt.icon} size={24} color={opt.color || "#000"} style={styles.icon} />
              <ThemedText style={[styles.label, opt.color && { color: opt.color }]}>
                {opt.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
           <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <ThemedText style={styles.cancelText}>Cancelar</ThemedText>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
    color: '#888',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
  },
  icon: {
    marginRight: 16,
  },
  label: {
    fontSize: 18,
  },
  cancelButton: {
    marginTop: 20,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
  },
  cancelText: {
    color: '#FA2D48',
    fontSize: 18,
    fontWeight: '600',
  }
});


