import React, { useState, useEffect } from "react";
import { SafeAreaView, View, ScrollView, Text, Image, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useNavigation } from '@react-navigation/native';
import userService2 from "../../api/userService2";
import checkmark from '../../../assets/pngtree-check-mark-icon-design-template-vector-isolated-png-image_711429.jpg'
export default ({ route }) => {
  const { field, total, date, selectedTime, selectedDay, selectedGameType, selectedPlayers,slot } = route.params;
  const [userProfile, setUserProfile] = useState({});
  const navigation = useNavigation();

  const handleConfirmPress = async () => {
    try {
      // Ensure all required details are available
      if (!field || !date || !slot || !slot.start || !slot.end) {
        Alert.alert("Error", "Missing required booking details.");
        return;
      }

      // Prepare the time slots
      const timeSlot = [
        {
          startTime: slot.start,
          endTime: slot.end,
        },
      ];
      // Call the createBooking function from userService2
    const bookingResponse = await userService2.createBooking(field._id, date, timeSlot, selectedPlayers);

      // If the booking is successful, show a success message
      Alert.alert(
        "Success",
        "Booking confirmed successfully!",
        [
          {
            text: "OK",
            onPress: () =>    navigation.navigate('Ticket', {userProfile,
              field,
              total,
              date: date.toString(), // Convert Date object to string
              selectedTime,
              selectedDay,
              selectedGameType,
              selectedPlayers,slot
            }), // Navigate to home or another screen
          },
        ]
      );
    } catch (error) {
      console.error("Error confirming booking:", error);

      // Show an appropriate error message
      const errorMessage = error.response?.data?.message || "Failed to create booking.";
      Alert.alert("Error", errorMessage);
    }
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const profile = await userService2.getUserProfile2();
        setUserProfile(profile);
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    };
    fetchUserProfile();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.content}>
          <Image
            source={checkmark}
            resizeMode={"stretch"}
            style={styles.successImage}
          />   console.log('Selected Slot:', slot); // Log the slot object

          <Text style={styles.successText}>Payment Successful</Text>
          <View style={styles.detailsContainer}>
            <Text style={styles.detailText}>Field: {field._id}</Text>
            <Text style={styles.detailText}>Total: {total} TND</Text>
            <Text style={styles.detailText}>Date: {new Date(date).toLocaleDateString()}</Text>
            <Text style={styles.detailText}>Time:{`${slot.start} - ${slot.end}`}
            </Text>
            <Text style={styles.detailText}>Day: {selectedDay}</Text>
            <Text style={styles.detailText}>Game Type: {selectedGameType}</Text>
            <Text style={styles.detailText}>Players: {selectedPlayers}</Text>
            <Text style={styles.detailText}>User ID: {userProfile._id}</Text>
          </View>
          <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmPress}>
            <Text style={styles.confirmButtonText}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: "center",
    width: '100%',
  },
  successImage: {
    width: 250,
    height: 250,
    marginBottom: 20,
  },
  successText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 20,
  },
  detailsContainer: {
    width: '100%',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#F9F9F9',
    marginBottom: 20,
    alignItems: 'center',
  },
  detailText: {
    fontSize: 16,
    color: "#000000",
    marginBottom: 10,
    textAlign: 'center',
  },
  confirmButton: {
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007BFF',
    borderRadius: 10,
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#FFF',
  },
});