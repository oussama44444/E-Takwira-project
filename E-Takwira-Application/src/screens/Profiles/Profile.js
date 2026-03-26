import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  ScrollView,
  Text,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { TapGestureHandler, State } from "react-native-gesture-handler";
import userService from "../../api/userService"; // Import userService
import AsyncStorage from "@react-native-async-storage/async-storage"; // Add this import

export default (props) => {
  const navigation = useNavigation();
  const [userProfile, setUserProfile] = useState({
    firstname: '',
    lastname: '',
    email: ''
  });

  // Animation values
  const fadeAnim = useSharedValue(0);
  const bounceAnim = useSharedValue(1);
  const [hoveredItem, setHoveredItem] = useState(null);

  // Fetch user profile on component mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const profile = await userService.getUserProfile();
        setUserProfile({
          firstname: profile.firstname || 'Guest',
          lastname: profile.lastname || 'User',
          email: profile.email || 'guest@example.com'
        });
      } catch (error) {
        console.error("Error fetching user profile:", error);
        // If unauthorized, redirect to login
        if (error.response?.status === 401) {
          await AsyncStorage.removeItem("userToken");
          navigation.replace("Login");
        }
      }
    };
    fetchUserProfile();
  }, [navigation]);

  // Fade-in animation
  useEffect(() => {
    fadeAnim.value = withTiming(1, { duration: 1000, easing: Easing.ease });
  }, []);

  // Bounce animation for logout button
  const animateBounce = () => {
    bounceAnim.value = withTiming(1.2, { duration: 100 }, () => {
      bounceAnim.value = withTiming(1, { duration: 100 });
    });
  };

  // Navigation handlers
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("userToken"); // Remove token first
      navigation.replace("Login"); // Navigate to Login screen
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleSupport = () => {
    // Navigate to MainApp first if needed, then to Support
    navigation.navigate('MainApp', { screen: 'Support' });
  };
  const handleAccount = () => navigation.navigate("Account");
  const handleBookings = () => navigation.navigate("Bookings");
  const handleRefunds = () => navigation.navigate("Refunds");
  const handleFavorites = () => navigation.navigate("Favorites");
  const handlePrivacyPolicy = () => navigation.navigate("PrivacyPolicy");
  const handleTermsOfUse = () => navigation.navigate("TermsOfUse");

  // Hover effect handler
  const handleHover = (item) => {
    setHoveredItem(item);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          colors={["#BCFFE5", "#FFFFFF"]}
          style={styles.gradientHeader}
        >
          <Animated.View style={[styles.profileSection, { opacity: fadeAnim }]}>
            <View style={[styles.profileImage, styles.avatarContainer]}>
              <Feather name="user" size={30} color="#525252" />
            </View>
            <View style={styles.profileTextContainer}>
              <Text style={styles.profileName}>
                {userProfile.firstname} {userProfile.lastname}
              </Text>
              <Text style={styles.profileEmail}>{userProfile.email}</Text>
            </View>
          </Animated.View>
        </LinearGradient>

        {/* Menu Items */}
        <MenuItem
          icon={<Feather name="user" size={28} color="#00BE76" />}
          title="Account"
          onPress={handleAccount}
          isHovered={hoveredItem === "Account"}
          onHover={() => handleHover("Account")}
        />
        <MenuItem
          icon={<Feather name="calendar" size={28} color="#00BE76" />}
          title="Your Bookings"
          onPress={handleBookings}
          isHovered={hoveredItem === "Bookings"}
          onHover={() => handleHover("Bookings")}
        />
        <MenuItem
          icon={<Feather name="dollar-sign" size={28} color="#00BE76" />}
          title="Refunds"
          onPress={handleRefunds}
          isHovered={hoveredItem === "Refunds"}
          onHover={() => handleHover("Refunds")}
        />
        <MenuItem
          icon={<Feather name="star" size={28} color="#00BE76" />}
          title="Favourite Venues"
          onPress={handleFavorites}
          isHovered={hoveredItem === "Favorites"}
          onHover={() => handleHover("Favorites")}
        />
        <MenuItem
          icon={<Feather name="headphones" size={28} color="#00BE76" />}
          title="Support"
          onPress={handleSupport}
          isHovered={hoveredItem === "Support"}
          onHover={() => handleHover("Support")}
        />
        <MenuItem
          icon={<Feather name="shield" size={28} color="#00BE76" />}
          title="Privacy Policy"
          onPress={handlePrivacyPolicy}
          isHovered={hoveredItem === "PrivacyPolicy"}
          onHover={() => handleHover("PrivacyPolicy")}
        />
        <MenuItem
          icon={<Feather name="file-text" size={28} color="#00BE76" />}
          title="Terms of Use"
          onPress={handleTermsOfUse}
          isHovered={hoveredItem === "TermsOfUse"}
          onHover={() => handleHover("TermsOfUse")}
        />

        {/* Logout Button */}
        <TapGestureHandler
          onHandlerStateChange={({ nativeEvent }) => {
            if (nativeEvent.state === State.BEGAN) {
              handleHover("Logout");
            } else if (nativeEvent.state === State.END) {
              handleHover(null);
              handleLogout();
            }
          }}
        >
          <Animated.View
            style={[
              styles.logoutButton,
              hoveredItem === "Logout" && styles.logoutButtonHovered,
            ]}
          >
            <Animated.View style={{ transform: [{ scale: bounceAnim }] }}>
              <Feather
                name="power"
                size={28}
                color={hoveredItem === "Logout" ? "#FFFFFF" : "#FF0000"}
              />
            </Animated.View>
            <Text style={[styles.logoutText, hoveredItem === "Logout" && styles.logoutTextHovered]}>
              Logout
            </Text>
          </Animated.View>
        </TapGestureHandler>
      </ScrollView>
    </SafeAreaView>
  );
};

// Reusable MenuItem Component
const MenuItem = ({ icon, title, onPress, isHovered, onHover }) => {
  const scaleValue = useSharedValue(1);

  // Scale animation on hover
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  useEffect(() => {
    scaleValue.value = withTiming(isHovered ? 1.1 : 1, { duration: 100 });
  }, [isHovered]);

  return (
    <TapGestureHandler
      onHandlerStateChange={({ nativeEvent }) => {
        if (nativeEvent.state === State.BEGAN) {
          onHover();
        } else if (nativeEvent.state === State.END) {
          onHover(null);
          onPress();
        }
      }}
    >
      <Animated.View
        style={[
          styles.menuItem,
          { backgroundColor: isHovered ? "#E0FFE0" : "#FFFFFF" },
        ]}
      >
        <Animated.View style={[animatedStyle, styles.iconContainer]}>
          {React.cloneElement(icon, {
            size: 28,
            color: isHovered ? "#00BE76" : "#525252",
          })}
        </Animated.View>
        <Text style={[styles.menuText, { color: isHovered ? "#00BE76" : "#000000" }]}>
          {title}
        </Text>
        <Feather
          name="chevron-right"
          size={20}
          color={isHovered ? "#00BE76" : "#525252"}
          style={styles.arrowIcon}
        />
      </Animated.View>
    </TapGestureHandler>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
  },
  gradientHeader: {
    alignItems: "flex-start",
    paddingTop: 30,
    paddingBottom: 40,
    marginBottom: 10,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 20,
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
  },
  avatarContainer: {
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileTextContainer: {
    marginVertical: 10,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    marginHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  menuText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 15,
    flex: 1,
  },
  iconContainer: {
    marginRight: 10,
  },
  arrowIcon: {
    marginRight: 10,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 30,
    padding: 15,
    borderRadius: 10,
    marginHorizontal: 20,
  },
  logoutButtonHovered: {
    backgroundColor: "#FF0000",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 10,
  },
  logoutTextHovered: {
    color: "#FFFFFF",
  },
});