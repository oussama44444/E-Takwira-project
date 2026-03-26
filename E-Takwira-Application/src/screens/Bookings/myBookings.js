import React, { useState, useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import bookingService from '../../api/bookingService';
import { MaterialIcons, FontAwesome, Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const App = () => {
  const [bookingsData, setBookingsData] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');

  const fetchBookings = async (type) => {
    try {
      setLoading(true);
      const fetchFunction =
        type === 'upcoming'
          ? bookingService.getUpcomingBookings
          : bookingService.getPastBookings;

      let bookings = await fetchFunction();

      // Filter past bookings based on date
      if (type === 'past') {
        const today = new Date();
        bookings = bookings.filter((booking) => {
          const bookingDate = new Date(booking.date);
          return bookingDate < today; // Only keep dates in the past
        });
      }

      const bookingsWithFields = await Promise.all(
        bookings.map(async (booking) => {
          if (!booking || !booking.field || !booking.field._id) {
            return {
              ...booking,
              fieldName: 'Unknown Field',
              fieldImage: null,
              fieldLocation: 'Unknown Location',
              fieldRating: 0,
              fieldReviews: 0,
            };
          }

          try {
            const fieldDetails = await bookingService.getFieldDetails(
              booking.field._id
            );

            return {
              ...booking,
              fieldName: fieldDetails.name || 'Unknown Field',
              fieldImage: fieldDetails.images[0] || null,
              fieldLocation: fieldDetails.location || 'Unknown Location',
              fieldRating: fieldDetails.rating || 0,
              fieldReviews: fieldDetails.reviewCount || 0,
            };
          } catch {
           return {
  ...booking,
  fieldName: fieldDetails.name || 'Unknown Field',
  fieldImage: fieldDetails.images[0] || null,
  fieldLocation: fieldDetails.location || 'Unknown Location', // <-- use coordinates
  fieldRating: fieldDetails.rating || 0,
  fieldReviews: fieldDetails.reviewCount || 0,
};
          }
        })
      );

      setBookingsData((prevData) => ({
        ...prevData,
        [type]: bookingsWithFields,
      }));
    } catch (error) {
      console.error(`Error fetching ${type} bookings:`, error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings(activeTab);
  }, [activeTab]);
const openGoogleMaps = (fieldName, location) => {
  if (!location) return;
  const [lat, lng] = location.split(',').map(coord => coord.trim());
  const googleMapsUrl = `comgooglemaps://?q=${fieldName}&center=${lat},${lng}`;
  const appleMapsUrl = `maps://maps.apple.com/?q=${fieldName}&ll=${lat},${lng}`;
  const webGoogleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${fieldName}`;

  // Try to open Google Maps app, then Apple Maps, then fallback to web
 
  Linking.canOpenURL(googleMapsUrl).then(supported => {
    if (supported) {
      Linking.openURL(googleMapsUrl);
    } else {
      if (Platform.OS === 'ios') {
        Linking.canOpenURL(appleMapsUrl).then(appleSupported => {
          if (appleSupported) {
            Linking.openURL(appleMapsUrl);
          } else {
            Linking.openURL(webGoogleMapsUrl);
          }
        });
      } else {
        Linking.openURL(webGoogleMapsUrl);
      }
    }
  }).catch(err => {
    console.error('Error opening maps:', err);
    Linking.openURL(webGoogleMapsUrl);
  });
};
  const renderBookingItem = ({ item }) => (
    <View style={styles.bookingCard}>
      {/* Field Image Section */}
      {item.fieldImage ? (
        <Image source={{ uri: item.fieldImage }} style={styles.fieldImage} />
      ) : (
        <View style={[styles.fieldImage, styles.imagePlaceholder]}>
          <Ionicons name="image-outline" size={40} color="#999" />
          <Text style={styles.imagePlaceholderText}>No Image Available</Text>
        </View>
      )}

      {/* Field Info Section */}
      <View style={styles.fieldInfoContainer}>
        <View style={styles.fieldHeader}>
          <Text style={styles.fieldName} numberOfLines={1}>
            {item.fieldName}
          </Text>
         
        </View>

        <View style={styles.locationContainer}>
          <MaterialIcons name="location-on" size={16} color="#FF5722" />
          <Text style={styles.location} numberOfLines={1}>
            {item.fieldLocation}
          </Text>
        </View>

        <View style={styles.ratingContainer}>
          <FontAwesome name="star" size={14} color="#FFC107" />
          <Text style={styles.ratingText}>{item.fieldRating.toFixed(1)}</Text>
          <Text style={styles.reviewsText}>({item.fieldReviews} reviews)</Text>
        </View>
      </View>

      {/* Booking Details Section */}
      <View style={styles.bookingDetails}>
        <View style={styles.detailRow}>
          <MaterialIcons name="calendar-today" size={16} color="#666" />
<Text style={styles.detailText}>
  Date: {item.date ? new Date(item.date).toLocaleDateString() : 'Not specified'}
</Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialIcons name="access-time" size={16} color="#666" />
          <Text style={styles.detailText}>
  Time: {item.timeSlot && item.timeSlot.length > 0
    ? `${item.timeSlot[0].startTime} - ${item.timeSlot[0].endTime}`
    : 'Not specified'}
</Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialIcons name="people" size={16} color="#666" />
          <Text style={styles.detailText}>
  Players: {typeof item.players === 'number' && item.players > 0 ? item.players : 'Not specified'}
</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
      <TouchableOpacity
  style={[styles.actionButton, styles.directionButton]}
  onPress={() => openGoogleMaps(item.fieldName, item.fieldLocation)}
>
  <MaterialIcons name="directions" size={18} color="#FFF" />
  <Text style={styles.buttonText}>Directions</Text>
</TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.downloadButton]}
        >
          <MaterialIcons name="file-download" size={18} color="#FFF" />
          <Text style={styles.buttonText}>Ticket</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          colors={['#BCFFE5', '#FFFFFF']}
          style={styles.headerGradient}
        >
         
          <Text style={styles.sectionHeader}>My Bookings</Text>
        </LinearGradient>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'upcoming' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'upcoming' && styles.activeTabText,
              ]}
            >
              Upcoming
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'past' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('past')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'past' && styles.activeTabText,
              ]}
            >
              Past
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#00BE76" style={styles.loader} />
        ) : (
          <FlatList
            data={
              activeTab === 'upcoming'
                ? bookingsData.upcoming
                : bookingsData.past
            }
            renderItem={renderBookingItem}
            keyExtractor={(item) => item?.id ?? `${Math.random()}`}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <MaterialIcons name="event-busy" size={50} color="#CCC" />
                <Text style={styles.emptyText}>
                  No {activeTab} bookings found
                </Text>
                <Text style={styles.emptySubtext}>
                  Your {activeTab} bookings will appear here
                </Text>
              </View>
            }
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  headerGradient: {
    paddingVertical: 20,
    marginBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
  },
  sectionHeader: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 10,
    marginLeft: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 10,
    backgroundColor: '#EAEAEA',
    marginHorizontal: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#00BE76',
  },
  tabText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#FFF',
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  loader: {
    marginVertical: 40,
  },
  bookingCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    overflow: 'hidden',
  },
  fieldImage: {
    width: '100%',
    height: 160,
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingVertical: 30,
  },
  imagePlaceholderText: {
    color: '#999',
    marginTop: 10,
    fontSize: 14,
  },
  fieldInfoContainer: {
    padding: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldName: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  location: {
    color: '#666',
    fontSize: 14,
    marginLeft: 5,
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
    marginRight: 8,
  },
  reviewsText: {
    color: '#999',
    fontSize: 13,
  },
  bookingDetails: {
    padding: 16,
    paddingBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailText: {
    color: '#555',
    fontSize: 14,
    marginLeft: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    paddingTop: 0,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    paddingVertical: 12,
    marginHorizontal: 5,
  },
  directionButton: {
    backgroundColor: '#FF5722',
  },
  downloadButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 15,
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    textAlign: 'center',
    marginTop: 5,
    color: '#999',
    fontSize: 14,
  },
});

export default App;
