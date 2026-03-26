import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const WelcomeScreen = ({ navigation }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        setIsAuthenticated(true); // User is authenticated
      } else {
        setIsAuthenticated(false); // User is not authenticated
      }
    };

    checkAuth();
  }, []);

  const handleGetStarted = async () => {
    if (isAuthenticated) {
      navigation.replace("MainApp"); // Change from "Home" to "MainApp"
    } else {
      navigation.replace("Login");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        E-<Text style={styles.highlight}>TAKWIRA</Text>
      </Text>
      <Text style={styles.subtitle}>Have Fun with Friends!</Text>
      <Image 
        source={require("../../../assets/lala2.png")} 
        style={styles.logo} 
        resizeMode="contain" 
      />
      <TouchableOpacity 
        style={styles.button} 
        onPress={handleGetStarted} 
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F8", // Soft gradient background for a luxurious feel
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    paddingVertical: 40,
  },
  title: {
    fontSize: 50,
    fontWeight: "900", // Bolder font for greater emphasis
    color: "#222",
    textAlign: "center",
    marginBottom: 30, // Increased space after the title
    letterSpacing: 2, // More letter-spacing for a luxurious feel
    textShadowColor: "#0CAA4B", // Green shadow to create depth
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  highlight: {
    color: "#0CAA4B", // Green color to stand out
  },
  subtitle: {
    fontSize: 22,
    color: "#444",
    textAlign: "center",
    marginBottom: 40, // Increased space after subtitle
    fontWeight: "500",
    opacity: 0.9, // More visible subtitle for greater impact
    letterSpacing: 1, // Add some spacing for readability
  },
  logo: {
    width: 250, // Larger logo size
    height: 250, // Increased height
    marginBottom: 50, // Increased space after the logo
    borderRadius: 15, // Rounded corners for the logo
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 25, // Larger shadow for better depth effect
  },
  button: {
    backgroundColor: "#0CAA4B", // Vibrant green for high contrast
    paddingVertical: 18,
    paddingHorizontal: 70,
    borderRadius: 40, // More rounded for a premium feel
    elevation: 10, // Shadow effect for Android devices
    shadowColor: "#0CAA4B", // Green shadow matching the theme
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    transform: [{ scale: 1.1 }], // Slight scaling effect on hover
    marginTop: 30, // Added margin between button and logo
  },
  buttonText: {
    color: "#fff",
    fontSize: 24, // Larger text for better readability and impact
    fontWeight: "700", // Bold text for emphasis
    textAlign: "center",
  },
});

export default WelcomeScreen;
