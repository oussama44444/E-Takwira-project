import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
   Image 
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons"; // Import Ionicons for the back arrow
import { useNavigation } from "@react-navigation/native"; // Import navigation hook
import teamService from "../../api/teamService";
import matchService from "../../api/matchService";
import bookingService from "../../api/bookingService";
import ModalDropdown from 'react-native-modal-dropdown';

const { width } = Dimensions.get("window");

const colors = {
  primary: "#00BE76",
  primaryLight: "#BCFFE5",
  primaryDark: "#2E7D32",
  accent: "#FF6B6B",
  white: "#FFFFFF",
  black: "#1E1E1E",
  gray: "#525252",
  lightGray: "#E0E0E0",
};

const CreateMatch = () => {
  const navigation = useNavigation(); // Use navigation hook
  const [userTeams, setUserTeams] = useState([]);
const [publicTeams, setPublicTeams] = useState([]);



  const [bookings, setBookings] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [invitedTeam, setInvitedTeam] = useState("");
  const [selectedBooking, setSelectedBooking] = useState("");
  const [matchName, setMatchName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
const userTeamOptions = userTeams;
const publicTeamOptions = publicTeams;
  useEffect(() => {
    const fetchTeamsAndBookings = async () => {
      try {
        // Get teams where user is captain
        const userTeams = await teamService.getTeamsWhereUserIsCaptain();
        setUserTeams(userTeams);
  
        // Get all public teams
        const allPublicTeams = await teamService.getAllPublicTeams();
        
        // Get captain team IDs
        const captainTeamIds = userTeams.map(team => team._id);
        
        // Filter out teams where user is captain
        const filteredPublicTeams = allPublicTeams.filter(
          team => !captainTeamIds.includes(team._id)
        );
        
        setPublicTeams(filteredPublicTeams);
  
        const userBookings = await bookingService.getUpcomingBookings();
        setBookings(userBookings);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to fetch data. Please try again.");
      }
    };
  
    fetchTeamsAndBookings();
  }, []);

  const handleSubmit = async () => {
    if (!matchName || !selectedTeam || !invitedTeam || !description || !selectedBooking) {
      setError("All fields are required.");
      return;
    }

    try {
      const matchData = {
        name: matchName,
        description,
        teamAId: selectedTeam,
        invitedTeamId: invitedTeam,
        bookingId: selectedBooking,
      };

      await matchService.createMatch(matchData);

      Alert.alert("Success", "Match created successfully!");
      setMatchName("");
      setDescription("");
      setSelectedTeam("");
      setInvitedTeam("");
      setSelectedBooking("");
      
    } catch (err) {
      console.error("Error creating match:", err);
      setError("Failed to create match. Please try again.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <LinearGradient colors={[colors.primaryLight, colors.white]} style={styles.gradient} />

      {/* Go Back Arrow */}
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.goBackButton}>
        <Ionicons name="arrow-back" size={24} color={colors.primaryDark} />
      </TouchableOpacity>

      <Text style={styles.title}>Create Match</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Match Name */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Match Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter match name"
          value={matchName}
          onChangeText={setMatchName}
        />
      </View>

      {/* Match Description */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter match description"
          value={description}
          onChangeText={setDescription}
          multiline
        />
      </View>

      {/* Select Your Team */}
<View style={styles.inputContainer}>
  <Text style={styles.label}>Select Your Team</Text>
 <ModalDropdown
  options={userTeams}
  defaultValue="Select a team"
  style={styles.dropdown}
  dropdownStyle={{ width: '80%' }}
  renderRow={team => (
    <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10 }}>
      <Image source={{ uri: team.logo }} style={styles.teamLogo} />
      <Text style={{ marginLeft: 10 }}>{team.name}</Text>
    </View>
  )}
  renderButtonText={team => team.name}
  onSelect={(index, option) => setSelectedTeam(option._id)}
  renderSeparator={() => null}
/>
  {/* Show selected team logo and name below the dropdown */}
{selectedTeam ? (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
    <Image
      source={{ uri: userTeams.find(team => team._id === selectedTeam)?.logo }}
      style={styles.teamLogo}
    />
    <Text style={{ marginLeft: 10 }}>
      {userTeams.find(team => team._id === selectedTeam)?.name}
    </Text>
  </View>
) : null}
</View>

{/* Select Invited Team */}
<View style={styles.inputContainer}>
  <Text style={styles.label}>Select Invited Team</Text>
 <ModalDropdown
  options={publicTeams}
  defaultValue="Select a team"
  style={styles.dropdown}
  dropdownStyle={{ width: '80%' }}
  renderRow={team => (
    <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10 }}>
      <Image source={{ uri: team.logo }} style={styles.teamLogo} />
      <Text style={{ marginLeft: 10 }}>{team.name}</Text>
    </View>
  )}
  renderButtonText={team => team.name}
  onSelect={(index, option) => setInvitedTeam(option._id)}
  renderSeparator={() => null}
/>
  {/* Show selected team logo and name below the dropdown */}
  {invitedTeam ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
      <Image
        source={{ uri: publicTeams.find(team => team._id === invitedTeam)?.logo }}
        style={styles.teamLogo}
      />
      <Text style={{ marginLeft: 10 }}>
        {publicTeams.find(team => team._id === invitedTeam)?.name}
      </Text>
    </View>
  ) : null}
</View>
      {/* Select Booking */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Select Booking</Text>
        <Picker
          selectedValue={selectedBooking}
          onValueChange={(itemValue) => setSelectedBooking(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="Select a booking" value="" />
          {bookings.map((booking) => (
            <Picker.Item
              key={booking._id}
              label={`${booking.field.name} - ${new Date(booking.date).toLocaleString()}`}
              value={booking._id}
            />
          ))}
        </Picker>
      </View>

      {/* Submit Button */}
      <TouchableOpacity onPress={handleSubmit} style={styles.button}>
        <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.buttonGradient}>
          <Text style={styles.buttonText}>Create Match</Text>
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: colors.white,
  },
  gradient: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  goBackButton: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.primaryDark,
    marginBottom: 20,
    textAlign: "center",
  },
  teamLogo: {
  width: 32,
  height: 32,
  borderRadius: 16,
  backgroundColor: '#eee',
},
dropdown: {
  borderWidth: 1,
  borderColor: colors.lightGray,
  borderRadius: 10,
  padding: 12,
  backgroundColor: colors.white,
  marginTop: 5,
},
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.black,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.white,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  picker: {
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 10,
    backgroundColor: colors.white,
  },
  button: {
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 20,
  },
  buttonGradient: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  error: {
    color: colors.accent,
    marginBottom: 20,
    textAlign: "center",
  },
});

export default CreateMatch;