import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Alert, StyleSheet, ScrollView } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";
import axios from "axios";
import { Platform } from "react-native";
import { FontAwesome5, MaterialIcons } from "@expo/vector-icons";

const cities = [
  "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", "Jendouba", 
  "Kairouan", "Kasserine", "Kébili", "Kef", "Mahdia", "Manouba", "Médenine", 
  "Monastir", "Nabeul", "Sfax", "Sidi Bouzid", "Siliana", "Sousse", "Tataouine", 
  "Tozeur", "Tunis", "Zaghouan"
];

const RegisterScreen = () => {
  const navigation = useNavigation();
  
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [birthdate, setBirthdate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setBirthdate(selectedDate);
    }
  };

  const handleRegister = async () => {
    if (!firstname || !lastname || !email || !phone || !password || !city) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    try {
      await axios.post("http://192.168.100.23:5000/api/auth/register", {
        firstname, lastname, email, phone, password, birthdate, city
      });
      Alert.alert("Success", "Account created successfully!");
      navigation.navigate("Login");
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        {/* Avatar */}
        <FontAwesome5 name="user-circle" size={100} color="#4CAF50" style={styles.avatar} />
        <Text style={styles.title}>Sign Up</Text>

        <View style={styles.inputContainer}>
          <FontAwesome5 name="user" size={20} color="#4CAF50" style={styles.icon} />
          <TextInput
            style={[styles.input, firstname ? styles.inputFocus : null]}
            placeholder="First Name"
            placeholderTextColor="black"
            value={firstname}
            onChangeText={setFirstname}
          />
        </View>
        
        <View style={styles.inputContainer}>
          <FontAwesome5 name="user" size={20} color="#4CAF50" style={styles.icon} />
          <TextInput
            style={[styles.input, lastname ? styles.inputFocus : null]}
            placeholder="Last Name"
            placeholderTextColor="black"
            value={lastname}
            onChangeText={setLastname}
          />
        </View>

        <View style={styles.inputContainer}>
          <MaterialIcons name="email" size={20} color="#4CAF50" style={styles.icon} />
          <TextInput
            style={[styles.input, email ? styles.inputFocus : null]}
            placeholder="Email"
            placeholderTextColor="black"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputContainer}>
          <FontAwesome5 name="phone" size={20} color="#4CAF50" style={styles.icon} />
          <TextInput
            style={[styles.input, phone ? styles.inputFocus : null]}
            placeholder="Phone"
            placeholderTextColor="black"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        {/* Custom Date Picker Button */}
        <View style={styles.dateContainer}>
          <FontAwesome5 name="calendar-alt" size={20} color="#4CAF50" style={styles.icon} />
          <Pressable
            style={styles.datePicker}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>{birthdate.toDateString()}</Text>
          </Pressable>
        </View>
        
        {showDatePicker && (
          <DateTimePicker
            value={birthdate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onChangeDate}
          />
        )}

        <View style={styles.inputContainer}>
          <FontAwesome5 name="lock" size={20} color="#4CAF50" style={styles.icon} />
          <TextInput
            style={[styles.input, password ? styles.inputFocus : null]}
            placeholder="Password"
            placeholderTextColor="black"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {/* Avatar for Select City */}
        <View style={styles.cityContainer}>
          <FontAwesome5 name="map-marker-alt" size={20} color="#4CAF50" style={styles.icon} />
          <Picker
            selectedValue={city}
            style={styles.picker}
            onValueChange={(itemValue) => setCity(itemValue)}
          >
            <Picker.Item label="Select your city" value="" />
            {cities.map((city, index) => (
              <Picker.Item key={index} label={city} value={city} />
            ))}
          </Picker>
        </View>

        <Pressable style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Register</Text>
        </Pressable>

        {/* Login navigation */}
        <View style={styles.loginTextContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <Pressable onPress={() => navigation.navigate("Login")}>
            <Text style={[styles.loginText, styles.loginLink]}>Login</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",  // White background
    padding: 20,
    paddingBottom: 40,
  },
  avatar: {
    marginBottom: 20,
    borderColor: "#4CAF50", 
    borderWidth: 3,
    borderRadius: 50,
    padding: 5,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#4CAF50",
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "90%",
    backgroundColor: "#fff",  // White background for inputs
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
  },
  icon: {
    marginRight: 15,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#000", // Normal text color (black)
    borderBottomWidth: 1,
    borderBottomColor: "#ddd", // Default border color
  },
  inputFocus: {
    borderBottomColor: "#4CAF50", // Green border when input is focused
  },
  dateContainer: {
    flexDirection: "row", 
    alignItems: "center",
    width: "90%",
    backgroundColor: "#fff", 
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
  },
  datePicker: {
    flex: 1,
    justifyContent: "center",
  },
  dateText: {
    fontSize: 16,
    color: "#000",
    marginLeft: 10,
  },
  cityContainer: {
    flexDirection: "row", 
    alignItems: "center",
    width: "90%",
    backgroundColor: "#fff", 
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
  },
  picker: {
    flex: 1,
    height: 50,
    backgroundColor: "#fff",  // White background for picker
    borderRadius: 12,
    marginLeft: 15,
    borderWidth: 0,  // No border around picker
    color: "#333",  // Text color in picker
  },
  button: {
    backgroundColor: "#4CAF50", 
    width: "90%",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  loginTextContainer: {
    flexDirection: "row",
    marginTop: 10,
  },
  loginText: {
    fontSize: 16,
    color: "#333",
  },
  loginLink: {
    color: "#4CAF50",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});

export default RegisterScreen;
