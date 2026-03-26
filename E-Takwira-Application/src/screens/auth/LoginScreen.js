import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const LoginScreen = ({ navigation }) => {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem("userToken");
        if (token) {
          navigation.navigate("Home");
        }
      } catch (error) {
        console.error("Error checking auth:", error);
      }
    };
    checkAuth();
  }, []);

  const handleLogin = async () => {
    try {
      let token, userId;
  
      if (emailOrPhone && password) {
        // Normal login with credentials
        const response = await axios.post("http://192.168.100.23:5000/api/auth/login", {
          emailOrPhone,
          password,
        });
  
        if (response.data && response.data.token && response.data._id) {
          token = response.data.token;
          userId = response.data._id; // Use _id as userId
        } else {
          Alert.alert("Login Failed", "Invalid credentials or server error.");
          return;
        }
      } else {
        // Guest login (assign a random token)
        token = "guest_token_" + Math.random().toString(36).substring(7);
        userId = "guest_user"; // Assign a placeholder userId for guest users
      }
  
      // Store the user ID and token in AsyncStorage
      await AsyncStorage.setItem("userToken", token);
      await AsyncStorage.setItem("userId", userId); // Store the userId
      console.log("Stored User ID in AsyncStorage:", userId); // Debug log
  
      Alert.alert("Success", "Logged in successfully!");
      navigation.replace("MainApp"); // Navigate to the main app
    } catch (error) {
      console.error("Login Error:", error.response?.data || error.message); // Debug log
      Alert.alert("Login Failed", error.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.wrapper}
    >
      <Image source={require("../../../assets/lala2.png")} style={styles.logo} />
      <Text style={styles.title}>Have Fun with Friends!</Text>

      <View style={styles.inputContainer}>
        <Icon name="envelope" size={20} color="#4CAF50" style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Email or Phone"
          placeholderTextColor="#999"
          keyboardType="email-address"
          value={emailOrPhone}
          onChangeText={setEmailOrPhone}
        />
      </View>

      <View style={styles.inputContainer}>
        <Icon name="lock" size={20} color="#4CAF50" style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <Pressable style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Sign In</Text>
      </Pressable>

   

     

      <Text style={styles.switchText}>
        Don't have an account?{" "}
        <Text
          style={styles.signUpText}
          onPress={() => navigation.navigate("Register")}
        >
          Sign Up
        </Text>
      </Text>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
    borderRadius: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#000",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 20,
    width: "100%",
    maxWidth: 400,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: "#333",
  },
  button: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  guestButton: {
    backgroundColor: "#888",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  socialText: {
    fontSize: 16,
    marginBottom: 15,
    color: "#000",
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 400,
    marginBottom: 20,
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 10,
    width: "48%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  facebookButton: {
    backgroundColor: "#1877F2",
  },
  googleButton: {
    backgroundColor: "#DB4437",
  },
  socialButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 10,
  },
  switchText: {
    fontSize: 14,
    textAlign: "center",
    color: "#000",
  },
  signUpText: {
    color: "#4CAF50",
    fontWeight: "bold",
    textShadowColor: "rgba(76, 175, 80, 0.7)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
});

export default LoginScreen;
