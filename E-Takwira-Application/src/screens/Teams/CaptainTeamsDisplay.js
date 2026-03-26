import React, { useState, useEffect, useRef, useCallback } from "react";
import { Feather } from '@expo/vector-icons';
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
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { BlurView } from "expo-blur";
import teamService from "../../api/teamService"; // Import the teamService

const { width, height } = Dimensions.get("window");

const colors = {
  primary: "#00BE76",
  primaryLight: "#BCFFE5",
  primaryDark: "#2E7D32",
  accent: "#FF6B6B",
  white: "#FFFFFF",
  black: "#1E1E1E",
  gray: "#525252",
  lightGray: "#E0E0E0",
  success: "#4CAF50",
  warning: "#FFC107",
  info: "#2196F3",
};

export default function CaptainTeamsDisplay() {
  const navigation = useNavigation();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [searchText, setSearchText] = useState("");
  const [activeIndex, setActiveIndex] = useState(null);
  const [scrollY] = useState(new Animated.Value(0));
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Header animation on scroll
  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, -50],
    extrapolate: "clamp",
  });

  // Mount animation
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, []);

  // Fetch teams where the user is the captain
  const fetchCaptainTeams = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await teamService.getTeamsWhereUserIsCaptain(); // Call the backend API
      setTeams(data || []);
    } catch (err) {
      console.error("Error fetching captain's teams:", err);
      setTeams([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch on mount and when screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchCaptainTeams();
    }, [fetchCaptainTeams])
  );

  // Filtered teams based on search
  const filteredTeams = teams.filter((team) =>
    team.name?.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleTeamPress = (teamId) => {
    navigation.navigate("TeamDetails", { teamId });
  };

  const renderTeamItem = (team) => (
    <TouchableOpacity
      key={team._id}
      style={styles.teamItem}
      onPress={() => handleTeamPress(team._id)}
    >
      <LinearGradient
        colors={["#00BE76", "#2E7D32"]}
        style={styles.teamItemGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.teamContent}>
          <Image
            source={
              team.logo
                ? { uri: team.logo }
                : require("../../../assets/lala2.png")
            }
            style={styles.teamLogo}
          />
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.teamSubtitle}>
            {team.members?.length || 0} Players
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.primaryLight} />
    {/* Header with Back Button */}
    <View style={styles.header}>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Feather name="arrow-left" size={24} color={colors.primary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Your Teams</Text>
    </View>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <BlurView intensity={90} tint="light" style={styles.searchBlur}>
          <View style={styles.searchBox}>
            <Icon name="search" size={22} color="#555" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search your teams..."
              placeholderTextColor="#888"
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
        </BlurView>
      </View>

      {/* Teams List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <Text style={styles.loadingText}>Loading teams...</Text>
        ) : filteredTeams.length === 0 ? (
          <Text style={styles.emptyText}>No teams found</Text>
        ) : (
          filteredTeams.map((team) => renderTeamItem(team))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 10,
    backgroundColor: colors.primaryLight,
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
  searchContainer: {
    padding: 16,
    backgroundColor: colors.primaryLight,
  },
  searchBlur: {
    borderRadius: 12,
    overflow: "hidden",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.black,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  teamItem: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: "hidden",
  },
  teamItemGradient: {
    padding: 16,
    borderRadius: 12,
  },
  teamContent: {
    alignItems: "center",
  },
  teamLogo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  teamName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
  },
  teamSubtitle: {
    fontSize: 14,
    color: colors.white,
  },
  loadingText: {
    textAlign: "center",
    marginTop: 20,
    color: colors.gray,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: colors.gray,
  },
});