import React from 'react';
import { View, Text, StyleSheet, Modal, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons'; // for the check icon
import ConfettiCannon from 'react-native-confetti-cannon'; // for the stars animation

const SuccessNotification = ({ visible, message, subMessage, onDismiss }) => {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <ConfettiCannon
          count={30}
          origin={{ x: -10, y: 0 }}
          fallSpeed={3000}
          fadeOut
          autoStart
        />
        <View style={styles.container}>
          <MaterialIcons name="check-circle" size={100} color="#34A853" />
          <Text style={styles.successText}>{message || 'Team Registered Successfully!'}</Text>
          <Text style={styles.subText}>{subMessage || 'Welcome to the league!'}</Text>
        </View>
      </View>
    </Modal>
  );
};

export default SuccessNotification;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    padding: 20,
  },
  successText: {
    marginTop: 20,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#34A853',
    textAlign: 'center',
  },
  subText: {
    marginTop: 10,
    fontSize: 18,
    color: '#555',
    textAlign: 'center',
  },
});
