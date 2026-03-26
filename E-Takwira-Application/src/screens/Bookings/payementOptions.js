import React from "react";
import { SafeAreaView, View, ScrollView, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import masterCardImage from '../../../assets/mastercard-og-image.png';
import visaCardImage from '../../../assets/download-visa-card-logo-icon-png-735811696866915avdywnhoab.png';
import paymentcard from '../../../assets/pngtree-payment-method-line-icon-png-image_6618992.png'
export default ({ route }) => {
  const navigation = useNavigation();
  const { field, total, date, selectedTime, selectedDay, selectedGameType, selectedPlayers,slot } = route.params;

  const handlePassPress = () => {
    navigation.navigate('PaymentSuccess', {
      field,
      total,
      date: date.toString(), // Convert Date object to string
      selectedTime,
      selectedDay,
      selectedGameType,
      selectedPlayers,slot
    });
  };

  const handleTestPress = () => {
    console.log('Selected Slot:', slot); // Log the slot object

  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          colors={["#BCFFE5", "#FFFFFF"]}
          style={styles.headerContainer}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Payment Methods</Text>
            <Image
  source={paymentcard}
  resizeMode="contain"
  style={styles.iconImage}
/>
          </View>
        </LinearGradient>
        <Text style={styles.sectionTitle}>Credit cards</Text>
        <TouchableOpacity style={styles.cardRow} onPress={() => alert('Pressed!')}>
        <Image
  source={masterCardImage}
  resizeMode="contain"
  style={styles.cardImage}
/>
          <Text style={styles.cardText}>Master card</Text>
          <Text style={styles.cardNumber}>****1234</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cardRow} onPress={() => alert('Pressed!')}>
        <Image
  source={visaCardImage}
  resizeMode="contain"
  style={styles.cardImage}
/>
          <Text style={styles.cardText}>Visa</Text>
          <Text style={styles.cardNumber}>****5678</Text>
        </TouchableOpacity>
       
        <TouchableOpacity style={styles.passButton} onPress={handlePassPress}>
          <Text style={styles.passButtonText}>Pass</Text>
        </TouchableOpacity>
      
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    marginRight: 10,
  },
  iconImage: {
    width: 50,
    height: 50,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 10,
    paddingHorizontal: 20,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  cardImage: {
    width: 40,
    height: 40,
  },
  cardText: {
    marginLeft: 20,
    fontSize: 16,
  },
  cardNumber: {
    marginLeft: 'auto',
    fontSize: 16,
  },
  addButton: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 16,
    color: '#00BE76',
  },
  passButton: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00BE76',
    borderRadius: 10,
    margin: 20,
  },
  passButtonText: {
    fontSize: 16,
    color: '#FFF',
  },
  testButton: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF5733',
    borderRadius: 10,
    margin: 20,
  },
  testButtonText: {
    fontSize: 16,
    color: '#FFF',
  },
});