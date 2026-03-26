import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, SafeAreaView, Animated, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getAllTimeSlots } from '../../api/userSlots'

const { width } = Dimensions.get('window');
const colors = {
  primary: "#00BE76",
  secondary: "#FFFFFF",
  darkPrimary: "#008E5E",
  text: "#1E293B",
  lightText: "#64748B",
  background: "#F8FAFC",
  cardBackground: "#FFFFFF",
  divider: "#E2E8F0",
  accent: "#F59E0B",
  night: "#1E293B",
  success: "#10B981",
  error: "#EF4444",
  premium: "#8B5CF6",
};

const BookingTime = ({ navigation, route }) => {
  const field = route.params?.field;
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [allTimeSlots, setAllTimeSlots] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    if (field?._id) {
      fetchAllTimeSlots(field._id);
    }
  }, []);

  const animatePress = (callback) => {
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.96,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start(() => callback && callback());
  };

  const fetchAllTimeSlots = async (fieldId) => {
    try {
      const slots = await getAllTimeSlots(fieldId);
      setAllTimeSlots(slots);
    } catch (error) {
      Alert.alert('Error', 'Failed to load time slots. Please try again later.');
    }
  };

  const handleDaySelect = (day) => {
    animatePress(() => {
      setSelectedDay(day);
      setSelectedSlot(null);
    });
  };

  const handleSlotSelect = (slot) => {
    animatePress(() => {
      setSelectedSlot(slot);
    });
  };

  const handleBooking = () => {
    if (!selectedDay || !selectedSlot) {
      Alert.alert('Selection Required', 'Please select both a day and time slot.');
      return;
    }

    const selectedDateObj = new Date(selectedDay.date);
    const timeRange = `${selectedSlot.start} - ${selectedSlot.end}`;

    navigation.navigate('BookingSummary', {
      field,
      selectedTime: timeRange,
      selectedDay: selectedDay.date,
      selectedDate: selectedDateObj,
      isNight: false,
      price: field?.price || 0,
      discount: 10,
      slot: selectedSlot
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.animatedContainer, { opacity: fadeAnim }]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header Section */}
          <Animated.View style={styles.headerContainer}>
            <LinearGradient
              colors={[colors.primary, colors.darkPrimary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.header}
            >
              <View style={styles.headerContent}>
                <TouchableOpacity 
                  onPress={() => navigation.goBack()} 
                  style={styles.backButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="chevron-back" size={28} color={colors.secondary} />
                </TouchableOpacity>
                <View style={styles.headerTextContainer}>
                  <Text style={styles.headerText} numberOfLines={1} ellipsizeMode="tail">
                    {field?.name || 'Premium Field'}
                  </Text>
                  <Text style={styles.subHeaderText}>SELECT YOUR TIME SLOT</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Date Carousel */}
          <View style={styles.datesCarouselContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>AVAILABLE DAYS</Text>
              <View style={styles.sectionDivider} />
            </View>
            <View style={styles.datesContainer}>
              {allTimeSlots.map((day, index) => (
                <Animated.View 
                  key={index} 
                  style={[
                    styles.dateCardWrapper,
                    selectedDay?.date === day.date && { zIndex: 1 }
                  ]}
                >
                  <TouchableOpacity
                    style={[
                      styles.dateCard,
                      selectedDay?.date === day.date && styles.selectedDateCard,
                      !selectedDay && index === 0 && styles.recommendedDateCard,
                    ]}
                    onPress={() => handleDaySelect(day)}
                    activeOpacity={0.85}
                  >
                    <Text style={[
                      styles.dateDayText,
                      selectedDay?.date === day.date && styles.selectedDateText,
                      !selectedDay && index === 0 && styles.recommendedDateText
                    ]}>
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}
                    </Text>
                    <Text style={[
                      styles.dateNumberText,
                      selectedDay?.date === day.date && styles.selectedDateText,
                      !selectedDay && index === 0 && styles.recommendedDateText
                    ]}>
                      {new Date(day.date).getDate()}
                    </Text>
                    {!selectedDay && index === 0 && (
                      <View style={styles.recommendedBadge}>
                        <Text style={styles.recommendedBadgeText}>BEST</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </View>

          {/* Time Slots Grid */}
          <View style={styles.timeSlotContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>AVAILABLE SLOTS</Text>
              <View style={styles.sectionDivider} />
            </View>
            {selectedDay ? (
              <View style={styles.timeSlots}>
                {selectedDay.slots?.map((slot, index) => (
                  <Animated.View key={index} style={styles.timeSlotWrapper}>
                    <TouchableOpacity
                      style={[
                        styles.timeSlot,
                        selectedSlot === slot && styles.selectedSlot
                      ]}
                      onPress={() => handleSlotSelect(slot)}
                      activeOpacity={0.85}
                    >
                      <Text style={[
                        styles.timeSlotText,
                        selectedSlot === slot && styles.selectedSlotText
                      ]}>
                        {slot.start} - {slot.end}
                      </Text>
                    </TouchableOpacity>
                  </Animated.View>
                ))}
              </View>
            ) : (
              <Text style={styles.noSlotsText}>Please select a day to see available slots</Text>
            )}
          </View>

          {/* Offer Card */}
          <Animated.View style={[styles.offerCard, { transform: [{ scale: scaleValue }] }]}>
            <LinearGradient
              colors={['#FEF3C7', '#FDE68A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.offerGradient}
            >
              <View style={styles.offerHeader}>
                <View style={styles.offerBadge}>
                  <Ionicons name="sparkles" size={16} color={colors.secondary} />
                  <Text style={styles.offerBadgeText}>EXCLUSIVE</Text>
                </View>
                <Text style={styles.offerValue}>-10 TND</Text>
              </View>
              <Text style={styles.offerTitle}>First Booking Discount</Text>
              <View style={styles.offerDivider} />
              <Text style={styles.offerDescription}>Apply this premium discount to your first booking experience</Text>
            </LinearGradient>
          </Animated.View>
        </ScrollView>

        {/* Footer */}
        {selectedSlot && (
          <Animated.View style={[
            styles.footer,
            { 
              transform: [{ translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [100, 0]
              })}] 
            }
          ]}>
            <View style={styles.priceContainer}>
              <Text style={styles.totalText}>TOTAL AMOUNT</Text>
              <View style={styles.priceValueContainer}>
                <Text style={styles.originalPrice}>{(field?.price || 0) } TND</Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.bookButton}
              onPress={handleBooking}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={[colors.primary, colors.darkPrimary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.bookButtonGradient}
              >
                <Text style={styles.bookButtonText}>CONFIRM BOOKING</Text>
                <Ionicons name="arrow-forward" size={20} color={colors.secondary} />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  animatedContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  headerContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 12,
  },
  header: {
    paddingVertical: 24,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerText: {
    color: colors.secondary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  subHeaderText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 1,
  },
  datesCarouselContainer: {
    marginTop: 24,
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: colors.lightText,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginRight: 12,
  },
  sectionDivider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  datesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateCardWrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
  dateCard: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderWidth: 2,
    borderColor: colors.divider,
    position: 'relative',
  },
  selectedDateCard: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    transform: [{ scale: 1.05 }],
  },
  recommendedDateCard: {
    borderColor: colors.accent,
  },
  dateDayText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.lightText,
    marginBottom: 8,
  },
  dateNumberText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  selectedDateText: {
    color: colors.secondary,
  },
  recommendedDateText: {
    color: colors.accent,
  },
  recommendedBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  recommendedBadgeText: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  timeSlotContainer: {
    marginTop: 24,
    paddingHorizontal: 24,
  },
  timeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  timeSlotWrapper: {
    width: '31%',
    marginBottom: 10,
  },
  timeSlot: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderWidth: 2,
    borderColor: colors.divider,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedSlot: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    transform: [{ scale: 1.05 }],
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  selectedSlotText: {
    color: colors.secondary,
  },
  noSlotsText: {
    color: colors.lightText,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  offerCard: {
    margin: 24,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  offerGradient: {
    padding: 20,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  offerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.premium,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    shadowColor: colors.premium,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  offerBadgeText: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 8,
    letterSpacing: 1,
  },
  offerTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 6,
  },
  offerValue: {
    color: colors.premium,
    fontSize: 20,
    fontWeight: '900',
  },
  offerDivider: {
    height: 2,
    backgroundColor: 'rgba(245, 158, 11, 0.3)',
    marginVertical: 12,
  },
  offerDescription: {
    color: colors.lightText,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: colors.cardBackground,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  priceContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  totalText: {
    color: colors.lightText,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  priceValueContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  originalPrice: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    marginRight: 10,
  },
  discountedPrice: {
    color: colors.lightText,
    fontSize: 16,
    textDecorationLine: 'line-through',
    marginBottom: 2,
  },
  bookButton: {
    flex: 1,
    maxWidth: 200,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  bookButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  bookButtonText: {
    color: colors.secondary,
    fontSize: 16,
    fontWeight: '800',
    marginRight: 10,
    letterSpacing: 0.8,
  },
});

export default BookingTime;