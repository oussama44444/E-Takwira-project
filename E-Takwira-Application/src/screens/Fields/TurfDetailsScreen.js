import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useRoute } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";

export default function TurfDetailsScreen() {
  const route = useRoute();
  const { stadium } = route.params;

  return (
    <ScrollView style={styles.container}>
      {/* Image */}
      <Image source={stadium.image} style={styles.image} />

      {/* Stadium Name */}
      <View style={styles.content}>
        <Text style={styles.title}>{stadium.name}</Text>
        <View style={styles.rating}>
          <Icon name="star" size={20} color="gold" />
          <Text style={styles.ratingText}>4.0 [4]</Text>
        </View>

        {/* Location */}
        <View style={styles.location}>
          <Icon name="location-outline" size={18} color="gray" />
          <Text style={styles.locationText}>Juventus Academy Tunisia, R5RP+FW3, Tunis</Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          <TouchableOpacity style={styles.directionButton}>
            <Text style={styles.directionText}>Get Direction</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.callButton}>
            <Icon name="call-outline" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Amenities */}
        <Text style={styles.sectionTitle}>Amenities</Text>
        <View style={styles.amenities}>
          <Text style={styles.amenity}>✅ Security</Text>
          <Text style={styles.amenity}>✅ Card Accepted</Text>
          <Text style={styles.amenity}>✅ Free Parking</Text>
          <Text style={styles.amenity}>✅ Toilets</Text>
          <Text style={styles.amenity}>✅ Showers</Text>
        </View>

        {/* Booking Button */}
        <TouchableOpacity style={styles.bookingButton}>
          <Text style={styles.bookingText}>PROCEED TO SELECT A BOOKING</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  image: { width: "100%", height: 200 },
  content: { padding: 16 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 5 },
  rating: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  ratingText: { marginLeft: 5, fontSize: 16 },
  location: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  locationText: { marginLeft: 5, color: "gray" },
  buttons: { flexDirection: "row", marginBottom: 15 },
  directionButton: { backgroundColor: "orange", padding: 10, borderRadius: 5, marginRight: 10 },
  directionText: { color: "white", fontWeight: "bold" },
  callButton: { backgroundColor: "green", padding: 10, borderRadius: 5 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 5 },
  amenities: { marginBottom: 20 },
  amenity: { fontSize: 16, marginBottom: 5 },
  bookingButton: { backgroundColor: "green", padding: 15, borderRadius: 5, alignItems: "center" },
  bookingText: { color: "white", fontWeight: "bold" },
});
