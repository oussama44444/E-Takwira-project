import React from "react";
import { SafeAreaView, View, ScrollView, Image, Text, TouchableOpacity, TextInput, Linking, Platform, Pressable } from "react-native";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';

const FieldCardStyle = ({ field, onBack, isFavorite: initialFavorite, onFavoriteChange }) => {
  const navigation = useNavigation();
  const [textInput1, setTextInput1] = useState('');
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const phone= field.owner.phone
  const onChangeTextInput1 = (text) => setTextInput1(text);
  
  const phonenum = () => {
    const phoneUrl = Platform.OS === 'android' ? `tel:${phone}` : `telprompt:${phone}`;
    Linking.canOpenURL(phoneUrl)
      .then(supported => {
        if (!supported) {
          Alert.alert('Phone number is not available');
        } else {
          return Linking.openURL(phoneUrl);
        }
      })
      .catch(err => console.error('Error opening phone dialer:', err));
  };

  const handleFavorite = () => {
    const newState = !isFavorite;
    setIsFavorite(newState);
    onFavoriteChange && onFavoriteChange(field._id, newState);
    
    if (newState) {
      alert('Added to favorites!');
    } else {
      alert('Removed from favorites!');
    }
  };

  const openGoogleMaps = () => {
    const [lat, lng] = field.location.split(',').map(coord => coord.trim());
    const googleMapsUrl = `comgooglemaps://?q=${field.name}&center=${lat},${lng}`;
    const appleMapsUrl = `maps://maps.apple.com/?q=${field.name}&ll=${lat},${lng}`;
    const webGoogleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${field.name}`;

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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <View style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1, backgroundColor: "#FFFFFF", marginBottom: 60 }}>
          <TouchableOpacity
            onPress={onBack}
            style={{
              position: 'absolute',
              top: 40,
              left: 20,
              zIndex: 1,
              backgroundColor: 'rgba(255,255,255,0.8)',
              borderRadius: 20,
              padding: 8,
            }}
          >
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>

          <Image
            source={{ uri: field.images[0] }}
            style={{ height: 174, width: '100%', marginBottom: 4 }}
            resizeMode="cover"
          />

          <View style={{ padding: 16 }}>
            <View style={{ 
              flexDirection: 'row', 
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8 
            }}>
              <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{field.name}</Text>
              <TouchableOpacity
                onPress={handleFavorite}
                style={{
                  padding: 5,
                  backgroundColor: isFavorite ? '#00BE76' : '#e8f7f0',
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#00BE76'
                }}
              >
                <Ionicons 
                  name={isFavorite ? "heart" : "heart-outline"} 
                  size={20} 
                  color={isFavorite ? '#fff' : "#00BE76"} 
                />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <Ionicons name="star" size={16} color="#00BE76" />
              <Text style={{ marginLeft: 4, color: '#666', fontSize: 14, fontWeight: '500' }}>{field.rating}</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Ionicons name="location-sharp" size={16} color="#9F9F9F" />
              <Text style={{ marginLeft: 4, color: '#9F9F9F' }}>{field.city}</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <FontAwesome5 name="users" size={14} color="#00BE76" />
              <Text style={{ marginLeft: 6, color: '#00BE76' }}>{field.idealNumberOfPlayers} players</Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: "#FF3D00",
                  borderRadius: 5,
                  paddingVertical: 10,
                  paddingHorizontal: 20,
                  marginRight: 7,
                }}
                onPress={openGoogleMaps}
              >
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "bold" }}>Get Direction</Text>
              </TouchableOpacity>
              <Pressable onPress={phonenum}>
                <View style={{
                  backgroundColor: "#00BE76",
                  borderRadius: 5,
                  paddingVertical: 5,
                  paddingHorizontal: 9,
                }}>
                  <FontAwesome5 name="phone-alt" size={15} color="#fff" />
                </View>
              </Pressable>
            </View>
            
            {/* Discount Section */}
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#FFFFFF",
              borderColor: "#696969",
              borderRadius: 5,
              borderWidth: 1,
              paddingVertical: 7,
              paddingHorizontal: 12,
              marginBottom: 21,
              marginLeft: 14,
              alignSelf: 'flex-start',
            }}>
              <MaterialCommunityIcons name="tag-text-outline" size={22} color="#00BE76" style={{ marginRight: 11 }} />
              <View>
                <Text style={{
                  color: "#000000",
                  fontSize: 10,
                  marginBottom: 4,
                  marginHorizontal: 4,
                }}>
                  {"Discount 10 TND"}
                </Text>
                <Text style={{
                  color: "#3B3B3B",
                  fontSize: 10,
                }}>
                  {"First booking"}
                </Text>
              </View>
            </View>

            {/* Available Sports Section */}
            <Text style={{
              color: "#000000",
              fontSize: 12,
              fontWeight: "bold",
              marginBottom: 12,
              marginLeft: 15,
            }}>
              {"Available Sports"}
            </Text>

            <View style={{
              backgroundColor: "#00BE76",
              borderRadius: 13,
              paddingVertical: 8,
              paddingHorizontal: 15,
              alignSelf: 'flex-start',
              marginLeft: 10,
              marginBottom: 8,
            }}>
              <Text style={{
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: "bold",
              }}>
                {"Football"}
              </Text>
            </View>

            {/* Venue Info Section */}
            <Text style={{
              color: "#000000",
              fontSize: 12,
              fontWeight: "bold",
              marginBottom: 9,
              marginLeft: 15,
            }}>
              {"Venue info"}
            </Text>

            <View style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 11,
              marginLeft: 16,
            }}>
              <View style={{
                backgroundColor: "#00BE76",
                borderRadius: 9,
                paddingVertical: 4,
                paddingHorizontal: 9,
                marginRight: 4,
              }}>
                <Text style={{
                  color: "#FFFFFF",
                  fontSize: 10,
                  fontWeight: "bold",
                }}>
                  {"Pitch"}
                </Text>
              </View>
              <Ionicons name="ellipse" size={3} color="#000" style={{ marginRight: 4 }} />
              <Text style={{
                color: "#000000",
                fontSize: 14,
                fontWeight: "bold",
                marginVertical: 3,
              }}>
                {"1 Nets"}
              </Text>
            </View>

            {/* Equipment Section */}
            <Text style={{
              color: "#000000",
              fontSize: 12,
              fontWeight: "bold",
              marginBottom: 15,
              marginLeft: 16,
            }}>
              {"Equipment Provided"}
            </Text>

            <Text style={{
              color: "#000000",
              fontSize: 12,
              fontWeight: "bold",
              marginBottom: 10,
              marginLeft: 15,
            }}>
              {"Artificial Turf"}
            </Text>

            {/* Amenities section */}
            <Text style={{ color: "#000000", fontSize: 12, fontWeight: "bold", marginBottom: 11 }}>Amenities:</Text>
            {[
              { icon: "shield-checkmark", text: "Security", lib: Ionicons },
              { icon: "credit-card", text: "Card Accepted", lib: FontAwesome5 },
              { icon: "parking", text: "Free Parking", lib: FontAwesome5 },
              { icon: "toilet", text: "Toilets", lib: FontAwesome5 },
              { icon: "shower", text: "Showers", lib: FontAwesome5 }
            ].map((amenity, index) => {
              const IconComponent = amenity.lib;
              return (
                <View key={index} style={{ flexDirection: "row", alignItems: "center", marginBottom: 6, marginLeft: 20 }}>
                  <IconComponent name={amenity.icon} size={15} color="#00BE76" style={{ marginRight: 6 }} />
                  <Text style={{ color: "#000000", fontSize: 12, fontWeight: "bold", marginVertical: 2 }}>{amenity.text}</Text>
                </View>
              );
            })}
          </View>
        </ScrollView>

        <TouchableOpacity 
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            alignItems: "center",
            backgroundColor: "#00BE76",
            paddingVertical: 15,
          }}
          onPress={() => navigation.navigate('BookingTime', { field })}
        >
          <Text style={{ color: "#FFFFFF", fontSize: 15, fontWeight: "bold" }}>PROCEED TO SELECT A BOOKING</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default FieldCardStyle;