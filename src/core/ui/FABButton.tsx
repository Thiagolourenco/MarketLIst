import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AddIcon, CameraIcon } from './icons';

interface FABButtonProps {
  onPress?: () => void;
  onCameraPress?: () => void;
}

export function FABButton({ onPress, onCameraPress }: FABButtonProps) {
  return (
    <View style={styles.container}>
      {onCameraPress ? (
        <TouchableOpacity
          style={styles.cameraButton}
          onPress={onCameraPress}
          activeOpacity={0.8}
        >
          <CameraIcon width={24} height={24} color="#0F172A" />
        </TouchableOpacity>
      ) : null}
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View style={styles.button}>
          <AddIcon width={24} height={24} color="#FFFFFF" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 56,
    height: 132,
    right: 24,
    bottom: 96,
    zIndex: 2,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  button: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    width: 56,
    height: 56,
    backgroundColor: '#1F2925',
    borderWidth: 4,
    borderColor: '#FAFAF9',
    borderRadius: 9999,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 8,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 76,
    right: 0,
    width: 56,
    height: 56,
    borderRadius: 9999,
    backgroundColor: '#FAFAF9',
    borderWidth: 3,
    borderColor: '#E7E5E4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 8,
  },
});
