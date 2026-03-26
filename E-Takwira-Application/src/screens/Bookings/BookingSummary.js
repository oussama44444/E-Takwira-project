import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Easing,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const formatSelectedDate = (date) => {
  if (!date) return "Select date";
 
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
 
  const localDate = new Date(date);
  const utcDate = new Date(Date.UTC(
    localDate.getUTCFullYear(),
    localDate.getUTCMonth(),
    localDate.getUTCDate()
  ));
 
  return `${days[utcDate.getUTCDay()]}, ${utcDate.getUTCDate()} ${months[utcDate.getUTCMonth()]} ${utcDate.getUTCFullYear()}`;
};

const calculateCancellationDeadline = (selectedDate, startHour) => {
  if (!selectedDate) return "N/A";
 
  const deadline = new Date(selectedDate);
  deadline.setUTCHours(startHour - 24, 0, 0, 0);
 
  const day = deadline.getUTCDate();
  const month = deadline.toLocaleString('default', { month: 'short', timeZone: 'UTC' });
  const time = deadline.toLocaleString('default', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC'
  }).toLowerCase();

  const getDaySuffix = (day) => {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  return `${day}${getDaySuffix(day)} ${month}, ${time}`;
};

const ProceedToPay = ({ selectedPayment, prices, handlePress, handleNavigateToPaymentOptions }) => {
  const scaleValue = new Animated.Value(1);

  const animateButton = () => {
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.95,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 100,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onPress = () => {
    animateButton();
    handlePress();
  };

  if (!selectedPayment) {
    return (
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderText} onPress={handleNavigateToPaymentOptions}>
          Please select a payment option
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.footerContent}>
      <View style={styles.paymentSummary}>
        <Text style={styles.paymentTypeText}>{selectedPayment}</Text>
        <Text style={styles.paymentAmountText}>
          {selectedPayment === 'Advance' ? prices.advance : prices.slotCost} TND
        </Text>
      </View>
      <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
        <TouchableOpacity
          style={styles.payNowButton}
          onPress={onPress}
          activeOpacity={0.8}
        >
          <Text style={styles.payNowText}>PAY NOW</Text>
          <Ionicons name="arrow-forward" size={20} color="#00BE76" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const BookingSummary = ({ navigation, route }) => {
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const {
    field = { name: "Default Field", price: 50 },
    selectedTime = { start: 8, end: 10 },
    selectedDate = new Date(),
    price = 50,
    discount = 10,
    isNight = false,    slot

  } = route.params || {};

  const [selectedPlayers, setSelectedPlayers] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);

  const formatTime = (hour) => {
    const period = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour} ${period}`;
  };

  const handlePress = () => {
    if (!selectedPayment) {
      Alert.alert('Payment Required', 'Please select a payment option');
      return;
    }
    if (!selectedPlayers) {
      Alert.alert('Players Required', 'Please select number of players');
      return;
    }

    const amount = selectedPayment === 'Advance' ? prices.advance : prices.slotCost;
   
    // Ensure we're passing a valid number
    const totalAmount = Number(amount);
    if (isNaN(totalAmount)) {
      console.error("Invalid amount:", amount);
      Alert.alert('Error', 'Invalid price calculation');
      return;
    }

    navigation.navigate('PaymentOptions', {
      field,
      total: totalAmount,
      date: selectedDate,
      selectedTime: {
        start: Number(selectedTime.start),
        end: Number(selectedTime.end)
      },
      selectedDay: formatSelectedDate(selectedDate),
      selectedGameType: field.name,
      selectedPlayers,
      fromSummary: true
      ,slot
    });
  };

  const handleNavigateToPaymentOptions = () => {
    navigation.navigate('PaymentOptions', {
      field,
      total: prices.total,
      date: selectedDate,
      selectedTime,
      selectedDay: formatSelectedDate(selectedDate),
      selectedGameType: field.name,
      selectedPlayers,slot
    });
  };

  const togglePaymentOption = (option) => {
    setSelectedPayment(selectedPayment === option ? null : option);
  };

  const calculatePrices = () => {
    // Ensure numeric values
    const slotCost = Number(price) || 0;
    const venueOffer = Number(discount) || 0;
    const serviceFee = 2;
   
    const total = Math.max(0, slotCost - venueOffer + serviceFee);
    const advance = Math.floor(slotCost * 0.4);
   
    return {
      slotCost,
      venueOffer,
      serviceFee,
      total,
      advance
    };
  };

  const prices = calculatePrices();

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#00BE76', '#00D68F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.academyText}>{field.name}</Text>
          <Text style={styles.headerSubtext}>Booking Summary</Text>
        </View>
        <FontAwesome5 name="futbol" size={20} color="white" style={styles.footballIcon} />
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollViewContent}>
        <Animated.View style={[styles.contentContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.dateTimeContainer}>
            <View style={styles.dateTimeCard}>
              <Ionicons name="calendar" size={20} color="#00BE76" />
              <Text style={styles.dateText}>{formatSelectedDate(selectedDate)}</Text>
            </View>
            <View style={styles.dateTimeCard}>
              <Ionicons name="time" size={20} color="#00BE76" />
              <Text style={styles.timeText}>
  {`${slot.start} - ${slot.end}`}</Text>
            </View>
          </View>

          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="receipt" size={16} color="#00BE76" />
              <Text style={styles.sectionTitle}>Bill Details</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Slot Cost</Text>
              <Text style={styles.billValue}>{prices.slotCost} TND</Text>
            </View>
           
         
            <View style={[styles.billRow, { marginTop: 8 }]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{prices.slotCost} TND</Text>
            </View>
          </View>

          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="credit-card" size={16} color="#00BE76" />
              <Text style={styles.sectionTitle}>Payment Options</Text>
            </View>
            <View style={styles.paymentOptionsContainer}>
              <TouchableOpacity
                style={[styles.paymentOption, selectedPayment === 'Advance' && styles.activePaymentOption]}
                onPress={() => togglePaymentOption('Advance')}
                activeOpacity={0.7}
              >
                <View style={[styles.paymentOptionHeader, selectedPayment === 'Advance' && styles.activePaymentHeader]}>
                  <Text style={[styles.paymentOptionText, selectedPayment === 'Advance' && styles.activePaymentText]}>
                    Advance (40%)
                  </Text>
                </View>
                <Text style={[styles.paymentOptionAmount, selectedPayment === 'Advance' && styles.activePaymentAmount]}>
                  {prices.advance} TND
                </Text>
                <FontAwesome5
                  name="check-circle"
                  size={20}
                  color="#00BE76"
                  style={[styles.checkIcon, selectedPayment !== 'Advance' && { opacity: 0 }]}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.paymentOption, selectedPayment === 'Full Amount' && styles.activePaymentOption]}
                onPress={() => togglePaymentOption('Full Amount')}
                activeOpacity={0.7}
              >
                <View style={[styles.paymentOptionHeader, selectedPayment === 'Full Amount' && styles.activePaymentHeader]}>
                  <Text style={[styles.paymentOptionText, selectedPayment === 'Full Amount' && styles.activePaymentText]}>
                    Full Amount
                  </Text>
                </View>
                <Text style={[styles.paymentOptionAmount, selectedPayment === 'Full Amount' && styles.activePaymentAmount]}>
                  {prices.slotCost} TND
                </Text>
                <FontAwesome5
                  name="check-circle"
                  size={20}
                  color="#00BE76"
                  style={[styles.checkIcon, selectedPayment !== 'Full Amount' && { opacity: 0 }]}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="users" size={16} color="#00BE76" />
              <Text style={styles.sectionTitle}>Number of Players</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.playerCountContainer}
            >
              {[8, 9, 10, 11, 12, 13, 14, 15].map((playerCount) => (
                <TouchableOpacity
                  key={playerCount}
                  style={[
                    styles.playerCountButton,
                    selectedPlayers === playerCount && styles.selectedPlayerCount
                  ]}
                  onPress={() => setSelectedPlayers(playerCount)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.playerCountText,
                    selectedPlayers === playerCount && styles.selectedPlayerCountText
                  ]}>
                    {playerCount}
                  </Text>
                  {selectedPlayers === playerCount && (
                    <FontAwesome5 name="check" size={12} color="white" style={styles.playerCheckIcon} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="exclamation-circle" size={16} color="#00BE76" />
              <Text style={styles.sectionTitle}>Cancellation Policy</Text>
            </View>
            <Text style={styles.cancellationText}>
              Cancel before <Text style={styles.greenDeadline}>{calculateCancellationDeadline(selectedDate, selectedTime.start)}</Text> to get a full refund.
              Service fee is non-refundable.
            </Text>
            <Text style={styles.cancellationText}>
              Late cancellations will result in full charge.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <ProceedToPay
          selectedPayment={selectedPayment}
          prices={prices}
          handlePress={handlePress}
          handleNavigateToPaymentOptions={handleNavigateToPaymentOptions}
        />
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  contentContainer: {
    opacity: 0,
  },
  header: {
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backButton: {
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  footballIcon: {
    marginLeft: 10,
  },
  academyText: {
    color: 'white',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerSubtext: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: 100,
  },
  dateTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  dateTimeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    width: width * 0.45,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  dateText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  timeText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  sectionContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginLeft: 8,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  billValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  discountValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00BE76',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00BE76',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00BE76',
  },
  paymentOptionsContainer: {
    flexDirection: "row",
    justifyContent: 'space-between',
  },
  paymentOption: {
    width: '48%',
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingBottom: 16,
  },
  activePaymentOption: {
    borderColor: "#00BE76",
    backgroundColor: "rgba(0, 190, 118, 0.05)",
  },
  paymentOptionHeader: {
    backgroundColor: "#E2E8F0",
    borderRadius: 8,
    paddingVertical: 6,
    marginBottom: 8,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  activePaymentHeader: {
    backgroundColor: "#00BE76",
  },
  paymentOptionText: {
    color: "#1E293B",
    fontSize: 14,
    fontWeight: "600",
  },
  activePaymentText: {
    color: "#FFFFFF",
  },
  paymentOptionAmount: {
    color: "#1E293B",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: 'center',
    marginTop: 8,
  },
  activePaymentAmount: {
    color: "#00BE76",
  },
  checkIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  playerCountContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  playerCountButton: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedPlayerCount: {
    backgroundColor: "#00BE76",
    borderColor: "#00BE76",
  },
  playerCountText: {
    color: "#1E293B",
    fontSize: 14,
    fontWeight: "600",
  },
  selectedPlayerCountText: {
    color: "#FFFFFF",
  },
  playerCheckIcon: {
    marginLeft: 4,
  },
  cancellationText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 6,
    lineHeight: 18,
  },
  greenDeadline: {
    color: '#00BE76',
    fontWeight: 'bold',
  },
  footer: {
    backgroundColor: "#00BE76",
    padding: 12,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  footerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  paymentSummary: {
    flex: 1,
  },
  paymentTypeText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontWeight: "600",
  },
  paymentAmountText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  payNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  payNowText: {
    color: "#00BE76",
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 6,
  },
  placeholderContainer: {
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  placeholderText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default BookingSummary;