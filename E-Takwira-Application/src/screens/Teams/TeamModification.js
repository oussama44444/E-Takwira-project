import React, { useState, useEffect } from 'react';
import SuccessNotification from '../../AnimatedNotification';
import { Feather } from '@expo/vector-icons';

import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StatusBar, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  FlatList,
  Modal,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import teamService from '../../api/teamService';
import { Picker } from '@react-native-picker/picker';
import matchService from '../../api/matchService';
const colors = {
  primary: '#00BE76',
  primaryLight: '#BCFFE5',
  primaryDark: '#2E7D32',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  black: '#1E1E1E',
  gray: '#525252',
  lightGray: '#E0E0E0',
};
const ROLE_MAP = {
  GK: "Goalkeeper",
  RB: "Right Back",
  CB: "Center Back",
  LB: "Left Back",
  CDM: "Central Defensive Midfielder",
  CM: "Central Midfielder",
  CAM: "Central Attacking Midfielder",
  RM: "Right Midfielder",
  LM: "Left Midfielder",
  ST: "Striker",
  RW: "Right Winger",
  LW: "Left Winger",
  SUB: "Substitute",
  NONE: "Without Position"
};
const positions = Object.keys(ROLE_MAP);

// Validation Schema
const TeamModificationSchema = Yup.object().shape({
  teamName: Yup.string().required('Team name is required').min(3, 'Too short!'),
  description: Yup.string().max(300, 'Description too long!'),
  logo: Yup.mixed().required('Team logo is required'),
  maxPlayers: Yup.number()
    .required('Max players is required')
    .min(5, 'Minimum 5 players required')
    .max(25, 'Maximum 25 players allowed'),
  isPublic: Yup.boolean().required('Visibility is required'),
  captainEmail: Yup.string()
    .email('Invalid email')
    .required('Captain email is required') // Make captain email mandatory
    .test('check-captain-email', 'Invalid captain email', async (value) => {
      if (!value) return false; // If empty, fail validation
      try {
        const response = await teamService.checkUserEmail(value); // Call API to check if email exists
        return response.exists; // Pass validation if email exists
      } catch (error) {
        console.error('Error validating captain email:', error.message);
        return false; // Fail validation if API call fails
      }
    }),
});
const TeamModificationScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { teamId } = route.params || {};
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [team, setTeam] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationSubMessage, setNotificationSubMessage] = useState('');
  const [matchRequests, setMatchRequests] = useState([]); // Match requests state
  const [isMatchRequestsModalVisible, setIsMatchRequestsModalVisible] = useState(false); // Match requests modal state
  // Fetch team details and pending requests on mount
  useEffect(() => {
    const fetchTeamDetails = async () => {
      try {
        console.log("Fetching team details for teamId:", teamId); // Debug log
        const data = await teamService.getTeam(teamId);
        console.log("Fetched Team Data:", data); // Debug log
  
        const requests = data.matchRequests || [];
        console.log("Match Requests:", requests); // Debug log
  
        // Filter only pending requests
        const pendingRequests = requests.filter((request) => request.status === "Pending");
        console.log("Pending Match Requests:", pendingRequests); // Debug log
  
        // Fetch match and team details for each pending request
        const detailedRequests = await Promise.all(
          pendingRequests.map(async (request) => {
            try {
              const match = await matchService.getMatchById(request.matchId);
              console.log("Fetched Match Data:", match); // Debug log
  
              // Extract the _id from the team object
              const invitedByTeamId = match.teams[0]?._id || match.teams[0];
              console.log("Invited By Team ID:", invitedByTeamId); // Debug log
  
              const invitedByTeam = await teamService.getTeam(invitedByTeamId);
              console.log("Fetched Invited By Team Data:", invitedByTeam); // Debug log
  
              return {
                ...request,
                matchName: match.name,
                invitedByTeamName: invitedByTeam.name,
              };
            } catch (error) {
              console.error("Error fetching match or team details:", error.message);
              return { ...request, matchName: "Unknown", invitedByTeamName: "Unknown" };
            }
          })
        );
  
        setTeam(data);
        setMembers(data.members || []);
        setPendingRequests(await teamService.getPendingRequests(teamId));
        setMatchRequests(detailedRequests); // Set detailed match requests
      } catch (error) {
        console.error("Failed to fetch team details:", error.response?.data || error.message);
        Alert.alert("Error", "Failed to fetch team details.");
      } finally {
        setIsLoading(false);
      }
    };
  
    if (teamId) fetchTeamDetails();
  }, [teamId]);
  // Handle image picking
  const pickImage = async (setFieldValue) => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setFieldValue('logo', result.assets[0].uri);
    }
  };
  const handleAcceptMatchRequest = async (matchId) => {
    try {
      console.log("Accepting Match Request for Match ID:", matchId); // Debug log
      const response = await matchService.respondToMatchRequest(matchId, "Accepted");
      console.log("Match Request Accepted:", response); // Debug log
  
      // Remove the accepted request from the list
      setMatchRequests(matchRequests.filter((request) => request.matchId !== matchId));
  
      Alert.alert("Success", "Match request accepted successfully!");
    } catch (error) {
      console.error("Failed to accept match request:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to accept match request.");
    }
  };
  
  const handleRejectMatchRequest = async (matchId) => {
    try {
      console.log("Rejecting Match Request for Match ID:", matchId); // Debug log
      const response = await matchService.respondToMatchRequest(matchId, "Rejected");
      console.log("Match Request Rejected:", response); // Debug log
  
      // Remove the rejected request from the list
      setMatchRequests(matchRequests.filter((request) => request.matchId !== matchId));
  
      Alert.alert("Success", "Match request rejected successfully!");
    } catch (error) {
      console.error("Failed to reject match request:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to reject match request.");
    }
  };
  // Handle member removal
  const handleRemoveMember = async (userId) => {
    try {
      await teamService.removeMember(teamId, userId);
      setMembers(members.filter((member) => member.user._id !== userId));
      Alert.alert('Success', 'Member removed successfully!');
    } catch (error) {
      console.error('Failed to remove member:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.msg || 'Failed to remove member.');
    }
  };    

  // Handle accepting a join request
  const handleAcceptRequest = async (userId) => {
    try {
      const response = await teamService.acceptJoinRequest(teamId, userId);
      const acceptedUser = pendingRequests.find((request) => request._id === userId);
  
      if (!acceptedUser) {
        throw new Error("No such request found.");
      }
  
      // Update members and pending requests
      setMembers([...members, { user: acceptedUser }]);
      setPendingRequests(pendingRequests.filter((request) => request._id !== userId));
  
      Alert.alert("Success", "Request accepted successfully!");
    } catch (error) {
      console.error("Failed to accept request:", error.response?.data || error.message);
      Alert.alert("Error", error.response?.data?.msg || "Failed to accept request.");
    }
  };
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  const handleDeclineRequest = async (userId) => {
    try {
      await teamService.declineJoinRequest(teamId, userId);
  
      // Remove the declined request from the pendingRequests list
      setPendingRequests(pendingRequests.filter((request) => request._id !== userId));
  
      Alert.alert("Success", "Request declined successfully!");
    } catch (error) {
      console.error("Failed to decline request:", error.response?.data || error.message);
      Alert.alert("Error", error.response?.data?.msg || "Failed to decline request.");
    }
  };
 const handleDeleteTeam = async () => {
  Alert.alert(
    "⚠️ Warning",
    "Are you sure you want to delete this team? This will also delete all associated matches.",
    [
      {
        text: "Cancel",
        style: "cancel"
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setIsLoading(true);
            const result = await teamService.deleteTeam(teamId);
            
            setNotificationMessage("Team Deleted Successfully!");
            setNotificationSubMessage("Team and associated matches have been removed.");
            setShowSuccessNotification(true);

            setTimeout(() => {
              setShowSuccessNotification(false);
              navigation.navigate("TeamsList");
            }, 2000);
          } catch (error) {
            console.error("Failed to delete team:", error);
            Alert.alert(
              "Error", 
              "Failed to delete team and associated matches."
            );
          } finally {
            setIsLoading(false);
          }
        }
      }
    ],
    { cancelable: true }
  );
};
  return (
    <View style={styles.mainContainer}>
      <LinearGradient
        colors={[colors.primaryLight, colors.white]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <SuccessNotification
            visible={showSuccessNotification}
            message={notificationMessage}
            subMessage={notificationSubMessage}
            onDismiss={() => setShowSuccessNotification(false)}
          />

          <View style={styles.headerContainer}>
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Feather name="arrow-left" size={24} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Modify Team</Text>
            </View>
            <View style={styles.headerDecoration} />
          </View>

          <View style={styles.formCard}>
            <Formik
              initialValues={{
                teamName: team?.name || '',
                description: team?.description || '',
                logo: team?.logo || null,
                maxPlayers: team?.maxPlayers || 11,
                isPublic: team?.isPublic || true,
                captainEmail: team?.captain?.email || '',
              }}
              validationSchema={TeamModificationSchema}
              onSubmit={async (values) => {
                setIsLoading(true);
                try {
                  // Update maxPlayers separately using the new API
                  await teamService.updateMaxPlayers(teamId, Number(values.maxPlayers));
              
                  // Update isPublic separately using the new API
                  await teamService.updateIsPublic(teamId, values.isPublic);
              
                  // Update other team details
                  const updatedTeam = {
                    name: values.teamName,
                    description: values.description,
                    logo: values.logo,
                  };
                  await teamService.updateTeam(teamId, updatedTeam);
              
                  // Update captain details
                  if (values.captainEmail !== team?.captain?.email) {
                    if (values.captainEmail) {
                      // Update captain if a new email is provided
                      const captainData = {
                        email: values.captainEmail,
                      };
                      const updatedCaptain = await teamService.updateCaptain(teamId, captainData);
              
                      // Add the new captain to the members list if not already present
                      const refreshedTeam = await teamService.getTeam(teamId);
                      const isAlreadyMember = refreshedTeam.members.some(
                        (member) => member.user._id === updatedCaptain.captain._id
                      );
                      if (!isAlreadyMember) {
                        refreshedTeam.members.push({ user: updatedCaptain.captain, position: "CAPTAIN" });
                      }
                      setMembers(refreshedTeam.members);
                    } else {
                      // Remove captain if the email is blank
                      await teamService.removeCaptain(teamId);
                    }
                  }
              
                  // Show the success notification
                  setShowSuccessNotification(true);
              
                  // Automatically hide the notification after 2 seconds
                  setTimeout(() => {
                    setShowSuccessNotification(false); // Hide the notification
                    navigation.goBack(); // Navigate back to TeamDetails
                  }, 2000); // 2-second delay
                } catch (error) {
                  console.error("Failed to update team:", error.response?.data || error.message);
              
                  if (error.response?.status === 404 || error.response?.status === 500) {
                    Alert.alert("Warning", "Some errors occurred, but the changes were saved.");
                  } else {
                    Alert.alert("Error", error.response?.data?.msg || "Failed to update team.");
                  }
                } finally {
                  setIsLoading(false); // Ensure the loading spinner is hidden
                }
              }}
            >
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                setFieldValue,
                values,
                errors,
                touched,
              }) => (
                <View style={styles.formContainer}>
                  {/* Logo Upload */}
                  <View style={styles.inputContainer}>
                    <TouchableOpacity 
                      onPress={() => pickImage(setFieldValue)}
                      style={styles.logoContainer}
                    >
                      {values.logo ? (
                        <Image source={{ uri: values.logo }} style={styles.logo} />
                      ) : (
                        <View style={styles.logoPlaceholder}>
                          <Ionicons name="image-outline" size={40} color={colors.gray} />
                          <Text style={styles.uploadText}>Upload Logo</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                    {touched.logo && errors.logo && (
                      <Text style={styles.errorText}>{errors.logo}</Text>
                    )}
                  </View>

                  {/* Team Name Input */}
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Team Name</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter team name"
                      value={values.teamName}
                      onChangeText={handleChange('teamName')}
                      onBlur={handleBlur('teamName')}
                    />
                    {touched.teamName && errors.teamName && (
                      <Text style={styles.errorText}>{errors.teamName}</Text>
                    )}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="Team Description"
                      value={values.description}
                      onChangeText={handleChange('description')}
                      onBlur={handleBlur('description')}
                      multiline
                      numberOfLines={4}
                    />
                    {touched.description && errors.description && (
                      <Text style={styles.errorText}>{errors.description}</Text>
                    )}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Maximum Players</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Max Players"
                      value={String(values.maxPlayers)}
                      onChangeText={(text) => setFieldValue('maxPlayers', text.replace(/[^0-9]/g, ''))}
                      keyboardType="numeric"
                    />
                    {touched.maxPlayers && errors.maxPlayers && (
                      <Text style={styles.errorText}>{errors.maxPlayers}</Text>
                    )}
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>Captain Email</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Captain Email"
                      value={values.captainEmail}
                      onChangeText={handleChange('captainEmail')}
                      onBlur={handleBlur('captainEmail')}
                      keyboardType="email-address"
                    />
                    {touched.captainEmail && errors.captainEmail && (
                      <Text style={styles.errorText}>{errors.captainEmail}</Text>
                    )}
                  </View>

                  <View style={styles.switchContainer}>
                    <Text style={styles.label}>Team Visibility</Text>
                    <TouchableOpacity 
                      style={styles.visibilityButton} 
                      onPress={() => setFieldValue('isPublic', !values.isPublic)}
                    >
                      <Text style={styles.visibilityButtonText}>
                        {values.isPublic ? 'Public' : 'Private'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Team Members Section */}
                  <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Team Members</Text>
                    <FlatList
                      data={members}
                      keyExtractor={(item) => item.user._id}
                      renderItem={({ item }) => (
                        <View style={styles.memberItem}>
                          <Image source={{ uri: item.user.avatar }} style={styles.avatar} />
                          <View style={styles.memberInfo}>
                            <Text style={styles.memberName}>
                              {item.user.firstname} {item.user.lastname}
                            </Text>
                            <Text style={styles.memberEmail}>{item.user.email}</Text>
                           <Picker
  selectedValue={item.position || 'NONE'}
  onValueChange={async (value) => {
    try {
      // Update the position locally
      const updatedMembers = members.map((member) =>
        member.user._id === item.user._id
          ? { ...member, position: value }
          : member
      );
      setMembers(updatedMembers);

      // Call the backend API to persist the change
      await teamService.changeMemberPosition(teamId, item.user._id, value);
    } catch (error) {
      console.error('Failed to update player position:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to update player position.');
    }
  }}
  style={styles.picker}
>
  {positions.map((position) => (
    <Picker.Item key={position} label={ROLE_MAP[position]} value={position} />
  ))}
</Picker>
                          </View>
                          <TouchableOpacity onPress={() => handleRemoveMember(item.user._id)}>
                            <Text style={styles.removeText}>Remove</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    />
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.button}
                      onPress={() => setIsModalVisible(true)}
                    >
                      <Text style={styles.buttonText}>Join Requests</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.button}
                      onPress={() => setIsMatchRequestsModalVisible(true)}
                    >
                      <Text style={styles.buttonText}>Match Requests</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.button, styles.submitButton]} 
                      onPress={handleSubmit}
                    >
                      <Text style={styles.buttonText}>Save Changes</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.button, styles.deleteButton]} 
                      onPress={handleDeleteTeam}
                    >
                      <Text style={styles.buttonText}>Delete Team</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </Formik>
          </View>

          {/* Modal for Pending Requests */}
          <Modal visible={isModalVisible} transparent animationType="slide">
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Pending Join Requests</Text>
              <FlatList
                data={pendingRequests}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                  <View style={styles.requestItem}>
                    <View>
                      <Text style={styles.requestName}>
                        {item.firstname || "Unknown"} {item.lastname || "User"}
                      </Text>
                      <Text style={styles.requestEmail}>{item.email || "No email provided"}</Text>
                    </View>
                    <View style={styles.requestActions}>
                      <TouchableOpacity
                        style={styles.acceptButton}
                        onPress={() => handleAcceptRequest(item._id)}
                      >
                        <Text style={styles.acceptButtonText}>Accept</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.declineButton}
                        onPress={() => handleDeclineRequest(item._id)}
                      >
                        <Text style={styles.declineButtonText}>Decline</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setIsModalVisible(false)}
              >
                <Text style={styles.closeModalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </Modal>

          {/* Modal for Match Requests */}
          <Modal visible={isMatchRequestsModalVisible} transparent animationType="slide">
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Pending Match Requests</Text>
              <FlatList
                data={matchRequests}
                keyExtractor={(item) => item.matchId}
                renderItem={({ item }) => (
                  <View style={styles.requestItem}>
                    <View>
                      <Text style={styles.requestName}>Match: {item.matchName}</Text>
                      <Text style={styles.requestEmail}>From: {item.invitedByTeamName}</Text>
                    </View>
                    <View style={styles.requestActions}>
                      <TouchableOpacity
                        style={styles.acceptButton}
                        onPress={() => handleAcceptMatchRequest(item.matchId)}
                      >
                        <Text style={styles.acceptButtonText}>Accept</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.declineButton}
                        onPress={() => handleRejectMatchRequest(item.matchId)}
                      >
                        <Text style={styles.declineButtonText}>Decline</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setIsMatchRequestsModalVisible(false)}
              >
                <Text style={styles.closeModalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </Modal>

        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  gradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  formContainer: {
    padding: 20,
    backgroundColor: colors.white,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    color: colors.accent,
    fontSize: 12,
    marginTop: 4,
  },
  switchContainer: {
    marginBottom: 20,
  },
  visibilityButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  visibilityButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonContainer: {
    marginTop: 20,
    gap: 10, // Reduced gap between buttons
  },
  button: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: colors.primary,
  },
  deleteButton: {
    backgroundColor: colors.accent,
  },
  sectionContainer: {
    marginTop: 24,
  },
  container: {
    padding: 20,
    backgroundColor: colors.white,
  },
  requestEmail: {
    color: colors.gray,
    fontSize: 14,
    marginTop: 4,
  },
  declineButton: {
    backgroundColor: '#dc3545', // Red background color
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  declineButtonText: {
    color: '#ffffff', // White text color
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  rejectButton: {
    backgroundColor: '#dc3545', // Red background color
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center', // Center the text inside the button
    justifyContent: 'center', // Center the text vertically
    marginLeft: 10, // Add spacing between the buttons
  },
  rejectButtonText: {
    color: '#ffffff', // White text color
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  
  requestActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  picker: {
    height: 50,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.gray,
    borderRadius: 8,
    marginTop: 10,
  },
  error: {
    color: colors.accent,
    fontSize: 12,
    marginBottom: 10,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    marginBottom: 20,
  },
  uploadText: {
    textAlign: 'center',
    color: colors.primary,
    marginBottom: 10,
  },
  switchText: {
    textAlign: 'center',
    color: colors.primaryDark,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primaryDark,
    marginBottom: 10,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: colors.textPrimary,
  },
  memberEmail: {
    color: colors.gray,
    fontSize: 14,
  },
  removeText: {
    color: colors.accent,
    fontWeight: 'bold',
  },
  
  showRequestsButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
right:25,
    paddingBottom: 20,
   
  },
    backButton: {
    padding: 8,
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.black,
    flex: 1,
  },
  showRequestsButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 20,
  },
  requestItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    width: '100%',
  },
  requestName: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  acceptButton: {
    backgroundColor: '#28a745', // Green background color
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center', // Center the text inside the button
    justifyContent: 'center', // Center the text vertically
    marginLeft: 10, // Add spacing between the button and the text
  },
  acceptButtonText: {
    color: '#ffffff', // White text color
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  closeModalButton: {
    backgroundColor: colors.danger,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
  },
  closeModalButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default TeamModificationScreen;