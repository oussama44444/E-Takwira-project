import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  TextInput,
  Dimensions,
  Platform,
  Vibration,
  Easing,
  StatusBar
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { BlurView } from 'expo-blur';
import teamService from '../../api/teamService'; // <-- Add this import

const { width, height } = Dimensions.get('window');

// Enhanced Color Palette
const colors = {
  primary: '#00BE76',
  primaryLight: '#BCFFE5',
  primaryDark: '#2E7D32',
  accent: '#FF6B6B',
  white: '#FFFFFF',
  black: '#1E1E1E',
  gray: '#525252',
  lightGray: '#E0E0E0',
  success: '#4CAF50',
  warning: '#FFC107',
  info: '#2196F3'
};

const TEAM_LOGOS = {
//   1: require("E-Takwira-Application/assets/lala2.png"),
//   2: require("E-Takwira-Application/assets/lala2.png"),
//   3: require("E-Takwira-Application/assets/lala2.png"),
//   4: require("E-Takwira-Application/assets/lala2.png"),
//   5: require("E-Takwira-Application/assets/lala2.png"),
//   6: require("E-Takwira-Application/assets/lala2.png"),
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [searchText, setSearchText] = useState('');
  const [activeIndex, setActiveIndex] = useState(null);
  const [scrollY] = useState(new Animated.Value(0));
  const [showSuccess, setShowSuccess] = useState(false);
  const successScale = useRef(new Animated.Value(0)).current;

  // NEW: State for teams from backend
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Header animation on scroll
  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, -50],
    extrapolate: 'clamp'
  });

  // Mount animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // Fetch teams from backend (moved out for reuse)
 // In TeamsDisplay.js, modify the fetchTeams function:
const fetchTeams = useCallback(async () => {
  try {
    setIsLoading(true);
    // Get all public teams
    const publicTeams = await teamService.getAllPublicTeams();
    
    try {
      // Get teams where user is captain (if any)
      const captainTeams = await teamService.getTeamsWhereUserIsCaptain();
      const captainTeamIds = captainTeams?.map(team => team._id) || [];

      // Filter out teams where user is captain (if any)
      const filteredTeams = publicTeams.filter(team => !captainTeamIds.includes(team._id));
      
      const teamsWithPlayers = filteredTeams.map(team => ({
        ...team,
        players: team.members || [],
      }));
      
      setTeams(teamsWithPlayers);
    } catch (captainError) {
      // If there's an error getting captain teams (user has no teams), 
      // just display all public teams
      console.log("User is not a captain of any team:", captainError);
      const teamsWithPlayers = publicTeams.map(team => ({
        ...team,
        players: team.members || [],
      }));
      setTeams(teamsWithPlayers);
    }
  } catch (err) {
    console.error("Error fetching teams:", err);
    setTeams([]);
  } finally {
    setIsLoading(false);
  }
}, []);
  // Fetch on mount and when screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchTeams();
    }, [fetchTeams])
  );

  const animateSuccess = () => {
    Animated.sequence([
      Animated.spring(successScale, {
        toValue: 1.1,
        friction: 3,
        useNativeDriver: true
      }),
      Animated.spring(successScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true
      })
    ]).start();
  };

  // Filtered teams based on search
  const filteredTeams = teams.filter(team =>
    team.name?.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleTeamPress = (teamId, index) => {
    setActiveIndex(index);
    Vibration.vibrate(10);
    navigation.navigate('TeamDetails', { teamId });
  };
  const handleCreateMatchPress = () => {
    navigation.navigate("CreateMatch");
  };
  const handleFabPress = () => {
    Vibration.vibrate([0, 50, 100, 50]);
    setShowSuccess(true);
    animateSuccess();
   
    setTimeout(() => {
      navigation.navigate('TeamRegistration');
      setShowSuccess(false);
      successScale.setValue(0);
    }, 1500);
  };

  const renderTeamItem = (team, index) => {
    const scaleValue = new Animated.Value(1);

    const onPressIn = () => {
      Animated.spring(scaleValue, {
        toValue: 0.96,
        friction: 3,
        useNativeDriver: true,
      }).start();
    };

    const onPressOut = () => {
      Animated.spring(scaleValue, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Animated.View
        key={team._id || index}
        style={[
          styles.teamItemContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleValue }],
          }
        ]}
      >
        <TouchableOpacity
  onPress={() => handleTeamPress(team._id, index)}
  onPressIn={onPressIn}
  onPressOut={onPressOut}
  activeOpacity={0.9}
>
  <LinearGradient
    colors={["#00BE76", "#2E7D32"]}
    style={styles.teamItemGradient}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
  >
    {/* Team content */}
    <View style={styles.teamContent}>
      <View style={styles.logoContainer}>
        {team.logo ? (
          <Image
            source={{ uri: team.logo }}
            style={styles.teamLogo}
            resizeMode="contain"
          />
        ) : (
          <Image
            source={require("../../../assets/lala2.png")}
            style={styles.teamLogo}
            resizeMode="contain"
          />
        )}
      </View>
      <View style={styles.teamTextContainer}>
        <Text style={styles.teamName}>{team.name?.toUpperCase() || "TEAM"}</Text>
        <Text style={styles.teamSubtitle}>TUNISIAN PREMIER LEAGUE</Text>
      </View>
      <View style={styles.teamStats}>
        <View style={styles.statItem}>
          <Icon name="people" size={16} color="rgba(255,255,255,0.8)" />
          <Text style={styles.statValue}>{team.players?.length ?? 0}</Text>
          <Text style={styles.statLabel}>PLAYERS</Text>
        </View>
     
      </View>
    </View>
    <LinearGradient
      colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0)']}
      style={styles.reflectionGradient}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    />
  </LinearGradient>
</TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[colors.primaryLight, colors.white]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
     
      <StatusBar barStyle="dark-content" backgroundColor={colors.primaryLight} />

      {/* Success Overlay */}
      {showSuccess && (
        <Animated.View style={[styles.successOverlay, {
          transform: [
            { scale: successScale },
            { translateY: successScale.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0]
            })}
          ],
          opacity: successScale
        }]}>
          <Animated.View style={[styles.successCircle, {
            transform: [{
              rotate: successScale.interpolate({
                inputRange: [0, 1],
                outputRange: ['-45deg', '0deg']
              })
            }]
          }]}>
            <Icon name="check" size={60} color={colors.white} />
          </Animated.View>
          <Text style={styles.successText}>Redirecting to Registration!</Text>
          <Text style={styles.successSubText}>Get ready to join the league!</Text>
        </Animated.View>
      )}

      {/* Floating Header */}
      <Animated.View style={[styles.headerContainer, { transform: [{ translateY: headerTranslateY }] }]}>
        <BlurView intensity={90} tint="light" style={styles.blurContainer}>
          <View style={styles.headerContent}>
            <View style={styles.headerRow}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.iconButton}
              >
                <Icon name="arrow-back" size={28} color="#333" />
              </TouchableOpacity>
             
              <View style={styles.headerTitleContainer}>
                <Text style={styles.headerTitle}>TUNISIAN TEAMS</Text>
                <Text style={styles.headerSubtitle}>2023-2024 SEASON</Text>
              </View>
             
              <TouchableOpacity style={styles.iconButton}>
                <Icon name="filter-list" size={28} color="#333" />
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Animated.View>

      {/* Floating Search Bar */}
      <View style={styles.searchContainer}>
        <BlurView intensity={90} tint="light" style={styles.searchBlur}>
          <View style={styles.searchBox}>
            <Icon name="search" size={22} color="#555" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Find your favorite team..."
              placeholderTextColor="#888"
              value={searchText}
              onChangeText={setSearchText}
            />
            {searchText.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setSearchText('');
                  Vibration.vibrate(5);
                }}
                style={styles.clearButton}
              >
                <Icon name="close" size={20} color="#888" />
              </TouchableOpacity>
            )}
          </View>
        </BlurView>
      </View>

      {/* Teams List */}
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        <View style={styles.teamsContainer}>
          {isLoading ? (
            <Text style={{ textAlign: 'center', marginTop: 40, color: '#888' }}>Loading teams...</Text>
          ) : filteredTeams.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="search-off" size={60} color="#888" />
              <Text style={styles.emptyText}>No teams found</Text>
              <Text style={styles.emptySubtext}>Try a different search term</Text>
            </View>
          ) : (
            filteredTeams.map((team, index) => renderTeamItem(team, index))
          )}
        </View>
      </Animated.ScrollView>
      <TouchableOpacity
  style={[styles.fabButton, { bottom: 100 }]} // Position above the FAB
  onPress={() => navigation.navigate("CaptainTeamsDisplay")}
>
  <LinearGradient
    colors={[colors.primary, colors.primaryDark]} // Same green gradient as the FAB
    style={styles.fabGradient} // Reuse the FAB gradient style
  >
    <Icon name="group" size={28} color="white" /> {/* Icon resembling a team */}
  </LinearGradient>
</TouchableOpacity>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fabButton}
        onPress={handleFabPress}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Icon name="add" size={28} color="white" />
        </LinearGradient>
      </TouchableOpacity>
     
    
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  captainButton: {
    position: "absolute",
    bottom: 100, // Position above the FAB
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30, // Circular button
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    height: height * 0.14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  blurContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  headerContent: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#333",
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  viewMatchesButton: {
    position: "absolute",
    bottom: 180, // Adjust position above other buttons
    right: 30, // Align to the right
    width: 140, // Wider button for text
    height: 50, // Adjust height for text
    borderRadius: 25, // Rounded button
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
    zIndex: 10,
  },
  viewMatchesGradient: {
    flex: 1,
    borderRadius: 25, // Match the button's rounded shape
    justifyContent: "center",
    alignItems: "center",
  },
  viewMatchesButtonText: {
    color: "#FFFFFF", // White text
    fontSize: 16, // Adjust font size
    fontWeight: "bold", // Bold text
  },
  searchContainer: {
    position: 'absolute',
    top: height * 0.12,
    left: 20,
    right: 20,
    zIndex: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  searchBlur: {
    padding: 2,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  scrollView: {
    flex: 1,
    marginTop: height * 0.2,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  teamsContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  teamItemContainer: {
    marginBottom: 20,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  teamItemGradient: {
    height: 140, // Reduced from 180
    borderRadius: 24,
    padding: 16, // Reduced from 20
    overflow: 'hidden',
  },
  teamContent: {
    flex: 1,
    zIndex: 2,
  },
  logoContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 40, // Reduced from 60
    height: 40, // Reduced from 60
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  teamLogo: {
    width: 30, // Reduced from 50
    height: 30, // Reduced from 50
  },
  teamTextContainer: {
    marginBottom: 10, // Reduced from 15
  },
  teamName: {
    fontSize: 16, // Reduced from 20
    fontWeight: '800',
    color: 'white',
    marginBottom: 2, // Reduced from 4
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  teamSubtitle: {
    fontSize: 10, // Reduced from 12
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.5, // Reduced from 1
  },
  teamStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16, // Reduced from 18
    fontWeight: '700',
    color: 'white',
    marginTop: 3, // Reduced from 5
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  statLabel: {
    fontSize: 9, // Reduced from 10
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.5, // Reduced from 1
    marginTop: 1, // Reduced from 2
  },
  reflectionGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    zIndex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 20,
    marginTop: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#555',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  fabButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
    zIndex: 10,
  },
  fabGradient: {
    flex: 1,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.97)',
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#00BE76',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 15,
  },
  successText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginTop: 10,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  successSubText: {
    fontSize: 18,
    color: '#525252',
    marginTop: 8,
  },
});