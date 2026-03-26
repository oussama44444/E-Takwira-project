import React, { useState, useCallback } from 'react';
import SuccessNotification from '../../AnimatedNotification';
import { Feather } from '@expo/vector-icons';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  StatusBar,ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import teamService from '../../api/teamService';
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
const TeamDetails = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { teamId } = route.params || {};
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [showUpcoming, setShowUpcoming] = useState(false);
const [upcomingMatches, setUpcomingMatches] = useState([]);
const [loadingUpcoming, setLoadingUpcoming] = useState(false);
const [upcomingError, setUpcomingError] = useState('');
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRequestSent, setIsRequestSent] = useState(false); // Track join request status
  const [isCaptain, setIsCaptain] = useState(false); // Track if the user is the captain
  const [isMember, setIsMember] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
const [notificationSubMessage, setNotificationSubMessage] = useState('');
  const handleUpdateCaptain = async (email) => {
    try {
      await teamService.updateCaptain(teamId, { email });
      await fetchTeam(); // Refresh the team details to reflect the updated members list
      Alert.alert("Success", "Captain updated successfully!");
    } catch (error) {
      console.error("Failed to update captain:", error.response?.data || error.message);
      Alert.alert("Error", error.response?.data?.msg || "Failed to update captain.");
    }
  };
  const fetchUpcomingMatches = async () => {
  setLoadingUpcoming(true);
  setUpcomingError('');
  try {
    const matches = await matchService.getUpcomingMatchesForTeam(team._id);
    setUpcomingMatches(matches);
    setShowUpcoming(true);
  } catch (err) {
    setUpcomingError('Could not load upcoming matches.');
    setShowUpcoming(true);
  } finally {
    setLoadingUpcoming(false);
  }
};
  // Fetch team details
  const fetchTeam = async () => {
    setIsLoading(true);
    try {
      const data = await teamService.getTeam(teamId); // Fetch team details
      setTeam(data);
  
      // Ensure the captain is included in the members list
      const updatedMembers = data.members || [];
      if (data.captain && !updatedMembers.some((member) => member.user._id === data.captain._id)) {
        updatedMembers.push({ user: data.captain, position: "CAPTAIN" });
      }
      setMembers(updatedMembers);
  
      // Retrieve the current user's ID
      const userId = await AsyncStorage.getItem("userId");
      console.log("Retrieved User ID from AsyncStorage:", userId); // Debug log
  
      if (!userId) {
        console.error("User ID not found in AsyncStorage.");
        return;
      }
  
      // Check if the user has a pending request
      const hasPendingRequest = data.pendingRequests?.some((request) => request._id === userId);
      console.log("Has Pending Request:", hasPendingRequest); // Debug log
  
      // Check if the user is already a member
      const isUserMember = updatedMembers.some((member) => member.user._id === userId);
      console.log("Is User Member:", isUserMember); // Debug log
  
      // Check if the user is the captain
      const captainStatus = await teamService.isCaptain(teamId); // Call the isCaptain API
      console.log("Is User Captain:", captainStatus.isCaptain); // Debug log
      setIsCaptain(captainStatus.isCaptain); // Update the state for captain status
  
      // Update the button states
      setIsRequestSent(hasPendingRequest);
      setIsMember(isUserMember);
    } catch (error) {
      console.error("Failed to fetch team details:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to fetch team details.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data when the page is focused
  useFocusEffect(
    useCallback(() => {
      fetchTeam();
    }, [teamId])
  );
  // Function to send a join request
  const sendJoinRequest = async () => {
    try {
      await teamService.addJoinRequest(teamId); // Call the API
      setIsRequestSent(true); // Update the state
  
      // Set notification content
      setNotificationMessage('Join Request Sent!');
      setNotificationSubMessage('The team captain will review your request.');
      setShowSuccessNotification(true); // Show the notification
  
      // Automatically hide the notification after 2 seconds
      setTimeout(() => {
        setShowSuccessNotification(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to send join request:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.msg || 'Failed to send join request.');
    }
  };
  // Navigate to TeamModification page
  const handleNavigateToModification = () => {
    // Set notification content
    setNotificationMessage('Redirecting to modification page');
    setNotificationSubMessage('Please wait...');
    setShowSuccessNotification(true); // Show the notification
  
    // Automatically hide the notification and navigate after 2 seconds
    setTimeout(() => {
      setShowSuccessNotification(false);
      navigation.navigate('TeamModification', { teamId }); // Navigate to the modification screen
    }, 2000);
  };
  const leaveTeam = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      if (!userId) {
        console.error("User ID not found in AsyncStorage.");
        return;
      }
  
      await teamService.removeMember(teamId, userId); // Call the API to remove the member
  
      // Update the members list by filtering out the current user
      const updatedMembers = members.filter((member) => member.user._id !== userId);
      setMembers(updatedMembers); // Update the state with the new members list
  
      setIsMember(false); // Update the state to reflect that the user is no longer a member
      Alert.alert("Success", "You have left the team.");
    } catch (error) {
      console.error("Failed to leave team:", error.response?.data || error.message);
      Alert.alert("Error", error.response?.data?.msg || "Failed to leave the team.");
    }
  };
  const cancelJoinRequest = async () => {
    try {
      await teamService.cancelJoinRequest(teamId); // Call the API to cancel the request
      setIsRequestSent(false); // Update the state
      // Removed the Alert.alert for success notification
    } catch (error) {
      console.error("Failed to cancel join request:", error.response?.data || error.message);
      Alert.alert("Error", error.response?.data?.msg || "Failed to cancel join request.");
    }
  };
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primaryLight, colors.white]}
        style={styles.gradientContainer}
      >
        <StatusBar backgroundColor={colors.primaryLight} barStyle="dark-content" />
        
        {/* Back Button */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Feather name="arrow-left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Team Details</Text>
        </View>
  
        <SuccessNotification
          visible={showSuccessNotification}
          message={notificationMessage}
          subMessage={notificationSubMessage}
          onDismiss={() => setShowSuccessNotification(false)}
        />
  
        <FlatList
          data={members}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={
            <View style={styles.cardContainer}>
              {/* Team Identity Card */}
              <LinearGradient
                colors={[colors.primaryLight, colors.white]}
                style={styles.teamCard}
              >
                {isLoading ? (
                  <ActivityIndicator size="large" color={colors.primary} />
                ) : team ? (
                  <>
                    <View style={styles.logoContainer}>
                      <Image source={{ uri: team.logo }} style={styles.teamLogo} />
                    </View>
                    <Text style={styles.teamName}>{team.name}</Text>
                    <Text style={styles.captainName}>
                      Captain: {team.captain?.firstname} {team.captain?.lastname}
                    </Text>
                    <Text style={styles.teamDescription}>{team.description}</Text>
  
                    {isCaptain && (
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleNavigateToModification}
                      >
                        <Text style={styles.actionButtonText}>Modify Team</Text>
                      </TouchableOpacity>
                    )}
                  </>
                ) : (
                  <Text style={styles.errorText}>Failed to load team.</Text>
                )}
              </LinearGradient>
  <TouchableOpacity
  style={[styles.actionButton, { marginTop: 16, marginBottom: 8 }]}
  onPress={fetchUpcomingMatches}
>
  <Text style={styles.actionButtonText}>Upcoming Matches</Text>
</TouchableOpacity>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Team Members ({members.length})</Text>
              </View>
            </View>
          }
          
  renderItem={({ item }) => {
    if (!item.user) {
      return (
        <View style={styles.memberItem}>
          <Text style={{ color: 'red' }}>User data not available</Text>
        </View>
      );
    }

    return (
      <View style={styles.memberItem}>
        <Image source={{ uri: item.user.avatar }} style={styles.avatar} />
        <View style={styles.memberInfo}>
          <Text style={styles.memberName}>
            {item.user.firstname} {item.user.lastname}
          </Text>
          <Text style={styles.memberEmail}>{item.user.email}</Text>
          <Text style={styles.memberPosition}>
            Position: {item.position || 'None'}
          </Text>
        </View>
      </View>
    );
  }}
  ListFooterComponent={<View style={{ height: 100 }} />}
/>

{/* Join Request Button */}
{!isMember && !isRequestSent && (
        <TouchableOpacity
          style={[styles.actionButton, styles.floatingButton]}
          onPress={sendJoinRequest}
        >
          <Text style={styles.actionButtonText}>Join Team</Text>
        </TouchableOpacity>
      )}

      {isRequestSent && !isMember && (
        <TouchableOpacity
          style={[styles.actionButton, styles.floatingButton, styles.dangerButton]}
          onPress={cancelJoinRequest}
        >
          <Text style={styles.actionButtonText}>Cancel Request</Text>
        </TouchableOpacity>
      )}

      {isMember && (
        <TouchableOpacity
          style={[styles.actionButton, styles.floatingButton, styles.dangerButton]}
          onPress={leaveTeam}
        >
          <Text style={styles.actionButtonText}>Leave Team</Text>
        </TouchableOpacity>
      )}
    </LinearGradient>
    {showUpcoming && (
  <View style={{
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    margin: 20,
    elevation: 3,
    maxHeight: 350,
  }}>
    <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 10 }}>Upcoming Matches</Text>
    {loadingUpcoming ? (
      <ActivityIndicator color="#00BE76" />
    ) : upcomingError ? (
      <Text style={{ color: 'red' }}>{upcomingError}</Text>
    ) : upcomingMatches.length === 0 ? (
      <Text>No upcoming matches.</Text>
    ) : (
      <ScrollView style={{ height: 220 }}>
        {upcomingMatches.map(match => {
          let opponent = "Unknown";
          if (team && Array.isArray(match.teams)) {
            const teamId = typeof team._id === "string" ? team._id : team._id?.toString();
            const opponentTeam = match.teams.find(t => t._id !== teamId);
            if (opponentTeam) {
              opponent = opponentTeam.name;
            }
          }
          let stadiumName = "";
          if (match.stadium && typeof match.stadium === "object") {
            stadiumName = match.stadium.name || match.stadium._id || "";
          } else {
            stadiumName = match.stadiumName || match.stadium || "";
          }
          return (
            <View key={match._id} style={{ marginBottom: 14, borderBottomWidth: 1, borderBottomColor: "#eee", paddingBottom: 8 }}>
              <Text style={{ fontWeight: "bold", fontSize: 16 }}>{match.name}</Text>
              <Text style={{ color: "#333" }}>
                {new Date(match.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(match.date).toLocaleDateString()}
              </Text>
              <Text style={{ color: "#666" }}>
                Stadium: {stadiumName || "TBD"}
              </Text>
              <Text style={{ color: "#00BE76" }}>
                Opponent: {opponent || "Unknown"}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    )}
    <TouchableOpacity onPress={() => setShowUpcoming(false)} style={{ marginTop: 10 }}>
      <Text style={{ color: "#00BE76", fontWeight: "bold" }}>Close</Text>
    </TouchableOpacity>
  </View>
)}
    </View>
  );
};

// Styles
const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
  },container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  gradientContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  
    paddingBottom: 10,
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  cardContainer: {
    padding: 16,
  },
  actionButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  dangerButton: {
    backgroundColor: colors.accent,
  },
  footer: {
    height: 100,
  },
  errorText: {
    color: colors.accent,
    textAlign: 'center',
    margin: 20,
  },
  memberPosition: {
    color: colors.gray,
    fontSize: 14,
    marginTop: 4,
  },
  teamCard: {
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  teamCardContent: {
    padding: 25,
    alignItems: 'center',
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(76, 175, 80, 0.3)',
    alignSelf: 'center', // Add this to center the container itself
    overflow: 'hidden', // Add this to ensure the image stays within borders
  },
  teamLogo: {
    width: '100%',
    height: '100%',
    borderRadius: 60, // Match parent's borderRadius
    resizeMode: 'cover', // Add this to ensure proper image scaling
  },
  teamName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primaryDark,
    marginBottom: 8,
    textAlign: 'center',
  },
  captainName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textSecondary,
    marginBottom: 8,
    textAlign: 'center',
  },
  teamDescription: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 16,
    lineHeight: 24,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.lightGray,
    borderRadius: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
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
  bottomButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  joinButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 10,
  },
  joinButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  modifyButton: {
    backgroundColor: colors.accent || '#FF5722',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: 'center',
  },
  modifyButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default TeamDetails;