import React, { useState, useEffect, useRef } from "react";
import matchService from "../../api/matchService";
import { Platform, StatusBar } from 'react-native';

import {
  SafeAreaView,
  View,
  ScrollView,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Animated,
  RefreshControl,
  StyleSheet,
  Dimensions,
  FlatList,
  ActivityIndicator
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, FontAwesome, Ionicons, Feather, AntDesign } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from "@react-navigation/native";
const { width, height } = Dimensions.get('window');

const FIXED_MATCHES = [
  {
    id: 1,
    homeTeam: "CHE",
    awayTeam: "EVE",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/1efcd91d-39ab-473c-b940-3a2771ce29b3",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/dac4ae11-18b6-46de-9682-254dace27263",
    date: "2025-05-19T12:00:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  },
  {
    id: 2,
    homeTeam: "LIV",
    awayTeam: "QPR",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/f7a0f19f-d703-4ecd-8818-f811072502ed",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/10cb2f11-651b-4ebe-86a3-5a25e0c0f9dc",
    date: "2025-05-20T14:00:00",
    isLive: true,
    homeScore: 2,
    awayScore: 1
  },
  {
    id: 3,
    homeTeam: "MCI",
    awayTeam: "NOR",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/313f8ede-514b-42fd-84f2-478023631ba7",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/e2523c8e-a554-4c5d-945d-8690ae3f6916",
    date: "2025-05-21T14:00:00",
    isLive: true,
    homeScore: 1,
    awayScore: 0
  },
  {
    id: 4,
    homeTeam: "NEW",
    awayTeam: "ARS",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/8e8482d4-b7e2-47d3-946c-44a8631fafce",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/9c84016c-fb8e-4e04-86ab-4865f32de384",
    date: "2025-05-22T14:00:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  },
  {
    id: 5,
    homeTeam: "SOU",
    awayTeam: "STO",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/b4c95609-5bb7-43eb-90ba-3ca89d22afdd",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/ea626725-6190-40b4-b072-0c1c919868b2",
    date: "2025-05-23T16:00:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  },
  {
    id: 6,
    homeTeam: "TOT",
    awayTeam: "MUN",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/tottenham-logo",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/manutd-logo",
    date: "2025-05-24T15:00:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  },
  {
    id: 7,
    homeTeam: "LEI",
    awayTeam: "WHU",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/leicester-logo",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/westham-logo",
    date: "2025-05-25T13:00:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  },
  {
    id: 8,
    homeTeam: "WOL",
    awayTeam: "AVL",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/wolves-logo",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/astonvilla-logo",
    date: "2025-05-26T14:00:00",
    isLive: true,
    homeScore: 1,
    awayScore: 1
  },
  {
    id: 9,
    homeTeam: "BHA",
    awayTeam: "BRE",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/brighton-logo",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/brentford-logo",
    date: "2025-05-27T19:45:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  },
  {
    id: 10,
    homeTeam: "CRY",
    awayTeam: "FUL",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/palace-logo",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/fulham-logo",
    date: "2025-05-28T20:00:00",
    isLive: true,
    homeScore: 2,
    awayScore: 0
  },
  {
    id: 11,
    homeTeam: "LEE",
    awayTeam: "BUR",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/leeds-logo",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/burnley-logo",
    date: "2025-05-29T19:45:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  },
  {
    id: 12,
    homeTeam: "WAT",
    awayTeam: "BOU",
    homeLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/watford-logo",
    awayLogo: "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/bournemouth-logo",
    date: "2025-05-30T15:00:00",
    isLive: false,
    homeScore: 0,
    awayScore: 0
  }
];

const MatchRow = React.memo(({ 
  homeTeam, 
  awayTeam, 
  homeLogo, 
  awayLogo, 
  date,
  onPress,
  isLast,
  isLive,
  homeScore,
  awayScore,
  name
}) => {
  const scaleValue = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      })
    ]).start();

    if (isLive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true
          })
        ])
      ).start();
    }
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const pulseColor = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 59, 48, 0.2)', 'rgba(255, 59, 48, 0.6)']
  });

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  return (
    <Animated.View 
      style={[
        styles.matchRowContainer,
        { 
          opacity: fadeAnim,
          transform: [
            { scale: scaleValue },
            { translateX: slideAnim }
          ],
          backgroundColor: isLive ? pulseColor : 'transparent'
        }
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={styles.matchRow}
      >
        <View style={styles.dateBadge}>
          <Text style={styles.dateBadgeText}>{formattedDate}</Text>
        </View>

        <View style={styles.teamContainer}>
          <Text style={styles.teamCode}>{homeTeam}</Text>
          <Animated.Image
            source={{ uri: homeLogo }}
            style={[styles.teamLogo, {
              transform: [{
                rotate: homeScore > 0 ? '5deg' : '0deg'
              }]
            }]}
            resizeMode="contain"
          />
          {isLive && (
            <Text style={styles.scoreText}>{homeScore}</Text>
          )}
        </View>

        <View style={styles.vsContainer}>
          {isLive ? (
            <LinearGradient
              colors={['#FF3B30', '#FF625B']}
              style={[styles.liveBadge]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View style={styles.liveIndicator} />
              <Text style={styles.vsText}>VS</Text>
            </LinearGradient>
          ) : (
            <Text style={styles.vsText}>VS</Text>
          )}
        </View>

        <View style={styles.teamContainer}>
          {isLive && (
            <Text style={styles.scoreText}>{awayScore}</Text>
          )}
          <Animated.Image
            source={{ uri: awayLogo }}
            style={[styles.teamLogo, {
              transform: [{
                rotate: awayScore > 0 ? '-5deg' : '0deg'
              }]
            }]}
            resizeMode="contain"
          />
          <Text style={styles.teamCode}>{awayTeam}</Text>
        </View>

        <MaterialIcons 
          name="chevron-right" 
          size={24} 
          color={isLive ? "#FF3B30" : "#C4C4C4"} 
        />
      </TouchableOpacity>

      {!isLast && <View style={[styles.divider, { backgroundColor: isLive ? 'rgba(255, 59, 48, 0.2)' : '#E0E0E0' }]} />}
    </Animated.View>
  );
});

export default function MatchesDisplay() {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [activeTab, setActiveTab] = useState("upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showAddMatch, setShowAddMatch] = useState(false);
  
  const searchAnim = useRef(new Animated.Value(0)).current;
  const datePickerAnim = useRef(new Animated.Value(0)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const fabAnim = useRef(new Animated.Value(0)).current;
  const modalAnim = useRef(new Animated.Value(0)).current;
 const fetchMatches = async () => {
  try {
    setError(null);
    setIsLoading(true);
    
    const data = await matchService.getAllMatches();
    console.log("Received matches:", data);

    // Show all matches for now (remove filtering temporarily for debugging)
    const formattedMatches = data.map(match => ({
      id: match.id,
      date: match.date,
      name: match.name,
      description: match.description,
      stadium: match.stadium,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      homeLogo: match.homeLogo,
      awayLogo: match.awayLogo,
      isLive: new Date() >= new Date(match.date),
      homeScore: match.homeScore || 0,
      awayScore: match.awayScore || 0,
      status: match.status,
      invitationStatus: match.invitationStatus
    }));

    console.log("Formatted matches:", formattedMatches);
    setMatches(formattedMatches);
  } catch (error) {
    console.error("Error fetching matches:", error);
    setError("Failed to load matches. Please try again.");
  } finally {
    setIsLoading(false);
  }
};

  useEffect(() => {
    fetchMatches();

    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      
      if (activeTab === 'live') {
        fetchMatches(); // Refresh live matches every 30 seconds
      }
    }, 30000);

    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
      delay: 300
    }).start();

    return () => clearInterval(timer);
  }, [activeTab]);

 // Update the onRefresh callback
 const onRefresh = React.useCallback(async () => {
  setRefreshing(true);
  Haptics.selectionAsync();
  try {
    await fetchMatches();
  } catch (error) {
    console.error("Error refreshing matches:", error);
  } finally {
    setRefreshing(false);
  }
}, []);

const handleMatchPress = (match) => {
  try {
    // Use Haptics.impactAsync instead
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('MatchDetails', {
      match: {
        id: match.id,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        homeLogo: match.homeLogo,
        awayLogo: match.awayLogo,
        date: match.date,
        stadium: match.stadium,
        description: match.description,
        isLive: match.isLive,
        homeScore: match.homeScore,
        awayScore: match.awayScore,
        name: match.name, 
      }
    });
  } catch (error) {
    // Fallback if haptics fail
    navigation.navigate('MatchDetails', { match });
  }
};

  const toggleSearch = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(searchAnim, {
      toValue: searchAnim._value === 0 ? 1 : 0,
      duration: 300,
      useNativeDriver: true
    }).start();
    if (searchAnim._value === 1) setSearchQuery("");
  };

  const toggleDatePicker = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(datePickerAnim, {
      toValue: showDatePicker ? 0 : 1,
      duration: 300,
      useNativeDriver: true
    }).start();
    setShowDatePicker(!showDatePicker);
  };

  const handleDateChange = (event, date) => {
    if (date) {
      setSelectedDate(date);
      setShowDatePicker(false);
    }
  };

  const clearDateFilter = () => {
    setSelectedDate(null);
  };

  const toggleAddMatch = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (showAddMatch) {
      Animated.parallel([
        Animated.spring(fabAnim, { toValue: 0, useNativeDriver: true }),
        Animated.timing(modalAnim, { 
          toValue: 0, 
          duration: 200,
          useNativeDriver: true 
        })
      ]).start(() => setShowAddMatch(false));
    } else {
      setShowAddMatch(true);
      Animated.parallel([
        Animated.spring(fabAnim, { toValue: 1, useNativeDriver: true }),
        Animated.timing(modalAnim, { 
          toValue: 1, 
          duration: 300,
          useNativeDriver: true 
        })
      ]).start();
    }
  };

  const addNewMatch = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    alert("Add match functionality would go here");
    toggleAddMatch();
  };

  const searchTranslateY = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-60, 0]
  });

  const datePickerTranslateY = datePickerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 0]
  });

  const headerTranslateY = headerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-50, 0]
  });

  const headerOpacity = headerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });

  const fabRotation = fabAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg']
  });

  const fabBottom = fabAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [30, 100]
  });

  const modalOpacity = modalAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.4]
  });

  const modalTranslateY = modalAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0]
  });

  const filteredMatches = matches.filter(match => {
    const matchesSearch = match.homeTeam.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         match.awayTeam.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDate = selectedDate ? 
      new Date(match.date).toDateString() === selectedDate.toDateString() : 
      true;
    
    return matchesSearch && matchesDate;
  });

  const upcomingMatches = filteredMatches.filter(match => !match.isLive);
  const liveMatches = filteredMatches.filter(match => match.isLive);

  const displayedMatches = activeTab === 'upcoming' ? upcomingMatches : liveMatches;

  const matchesByDate = displayedMatches.reduce((acc, match) => {
    const dateStr = new Date(match.date).toDateString();
    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(match);
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View 
        style={[
          styles.headerContainer,
          {
            transform: [{ translateY: headerTranslateY }],
            opacity: headerOpacity
          }
        ]}
      >
        <LinearGradient 
          start={{x:0, y:0}}
          end={{x:0, y:1}}
          colors={["#BCFFE5", "#FFFFFF"]}
          style={styles.headerGradient}
        >
      

          <View style={styles.headerContent}>
            
            <View style={styles.headerTextContainer}>
              
              <View style={styles.titleRow}>
                  {/* Go Back Button */}
  <TouchableOpacity 
    onPress={() => navigation.goBack()} 
    style={styles.goBackButton}
  >
    <Feather name="arrow-left" size={24} color="#00BE76" />
  </TouchableOpacity>
                <Text style={styles.leagueTitle}>Matches</Text>
                <View style={styles.headerButtons}>
                  <TouchableOpacity onPress={toggleSearch} style={styles.searchButton}>
                    <Feather name="search" size={20} color="#00BE76" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={toggleDatePicker} style={styles.dateButton}>
                    <Feather name="calendar" size={20} color="#00BE76" />
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.tabContainer}>
                <TouchableOpacity 
                  style={[styles.tabButton, activeTab === 'upcoming' && styles.activeTab]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setActiveTab('upcoming');
                  }}
                >
                  <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
                    UPCOMING
                  </Text>
                  {activeTab === 'upcoming' && (
                    <View style={styles.tabIndicator} />
                  )}
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.tabButton, activeTab === 'live' && styles.activeTab]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setActiveTab('live');
                  }}
                >
                  <Text style={[styles.tabText, activeTab === 'live' && styles.activeTabText]}>
                    LIVE
                  </Text>
                  {activeTab === 'live' && (
                    <View style={styles.tabIndicator} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#00BE76"
            colors={['#00BE76']}
            progressBackgroundColor="#FFFFFF"
          />
        }
      >
        <Animated.View 
          style={[
            styles.searchContainer, 
            { 
              transform: [{ translateY: searchTranslateY }],
            }
          ]}
        >
          <View style={styles.searchInnerContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search teams..."
              placeholderTextColor="#888"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus={false}
            />
            <TouchableOpacity onPress={toggleSearch} style={styles.closeSearch}>
              <Feather name="x" size={20} color="#888" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Animated.View 
          style={[
            styles.datePickerContainer, 
            { 
              transform: [{ translateY: datePickerTranslateY }],
            }
          ]}
        >
          {showDatePicker && (
            <View style={styles.datePickerWrapper}>
              <DateTimePicker
                value={selectedDate || new Date()}
                mode="date"
                display="spinner"
                onChange={handleDateChange}
                style={styles.datePicker}
              />
              {selectedDate && (
                <TouchableOpacity onPress={clearDateFilter} style={styles.clearDateButton}>
                  <Text style={styles.clearDateText}>Clear Date</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </Animated.View>

        {selectedDate && (
          <View style={styles.selectedDateContainer}>
            <Text style={styles.selectedDateText}>
              Showing matches for: {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </Text>
            <TouchableOpacity 
              onPress={clearDateFilter}
              style={styles.showAllButton}
            >
              <Text style={styles.showAllText}>Show All Matches</Text>
            </TouchableOpacity>
          </View>
        )}

{Object.entries(matchesByDate).length > 0 ? (
  <FlatList
    data={Object.entries(matchesByDate)}
    scrollEnabled={false}
    keyExtractor={([date]) => date} // Keep this
    renderItem={({ item: [date, dateMatches] }) => (
      <View key={date}> {/* Add key here */}
        <View style={styles.dateHeader}>
          <Text style={styles.dateText}>
            {new Date(date).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
          </Text>
          <AntDesign name="calendar" size={16} color="#FFFFFF" />
        </View>

        {dateMatches.map((match) => ( // Update this section
          <MatchRow
            key={match.id} // Add key here
            homeTeam={match.homeTeam}
            awayTeam={match.awayTeam}
            homeLogo={match.homeLogo}
            awayLogo={match.awayLogo}
            date={match.date}
            onPress={() => handleMatchPress(match)}
            isLast={dateMatches.indexOf(match) === dateMatches.length - 1}
            isLive={match.isLive}
            homeScore={match.homeScore}
            awayScore={match.awayScore}
          />
        ))}
      </View>
    )}
  />
        ) : (
          <View style={styles.noMatchesContainer}>
          {isLoading ? (
            // Show loading indicator when loading
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#00BE76" />
              <Text style={styles.loadingText}>Loading matches...</Text>
            </View>
          ) : (
            // Show no matches message only when not loading
            <>
              <Feather name="frown" size={40} color="#888" />
              <Text style={styles.noMatchesText}>
                {searchQuery ? 
                  "No matches found for your search" : 
                  activeTab === 'live' ? 
                  "No live matches right now" : 
                  "No matches on selected date"}
              </Text>
            </>
          )}
        </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {activeTab === 'live' ? 
              "Live matches update automatically" : 
              ""}
          </Text>
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <Animated.View 
        style={[
          styles.fabContainer,
          { 
            bottom: fabBottom,
            transform: [{ rotate: fabRotation }]
          }
        ]}
      >
    <TouchableOpacity 
  onPress={() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('CreateMatch'); // Make sure this matches the route name
  }}
  activeOpacity={0.8}
  style={styles.fabButton}
>
  <Feather name="plus" size={28} color="white" />
</TouchableOpacity>
      </Animated.View>

     
       
      
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scrollView: {
    flex: 1,
    marginTop: 10,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  headerGradient: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    paddingBottom: 20,
    paddingTop: Platform.OS === 'android' ?  0: 0, // Add extra padding for Android
  },
  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    marginBottom: 12,
    marginHorizontal: 13,
  },
  timeText: {
    color: "#0D0C0C",
    fontSize: 14,
    fontWeight: "bold",
  },
  statusIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIcon: {
    marginRight: 8,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginHorizontal: 5,
    marginTop: Platform.OS === 'android' ? 20 : 40, // Increase top margin
  },
  headerTextContainer: {
    flex: 1,
    marginTop: 15,
    marginRight: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    marginLeft: 15,
  },
  leagueTitle: {
    color: "#000000",
    fontSize: 18,
    fontWeight: "bold",
  },
  headerButtons: {
    flexDirection: 'row',
  },
  searchButton: {
    padding: 5,
    marginRight: 10,
  },
  dateButton: {
    padding: 5,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 15,
    marginRight: 8,
    position: 'relative',
  },
  activeTab: {
    backgroundColor: 'rgba(0, 190, 118, 0.1)',
  },
  tabText: {
    color: "#000000",
    fontSize: 12,
    fontWeight: "bold",
  },
  activeTabText: {
    color: '#00BE76',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 2,
    left: 12,
    right: 12,
    height: 3,
    backgroundColor: '#00BE76',
    borderRadius: 3,
  },
  goBackButton: {
    right:10,
    marginRight: 10, // Space between the arrow and the title
    padding: 1, // Add padding for touch area
     // Optional background for better visibility
    borderRadius: 20, // Make it circular
  },
  dateHeader: {
    backgroundColor: "#00BE76",
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    marginHorizontal: 13,
    shadowColor: '#00BE76',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  dateText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: '600',
  },
  matchRowContainer: {
    marginHorizontal: 13,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 4,
  },
  matchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  dateBadge: {
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
  },
  dateBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#555',
  },
  teamContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamCode: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "bold",
    minWidth: 40,
    textAlign: 'center',
  },
  teamLogo: {
    width: 32,
    height: 32,
    marginHorizontal: 8,
  },
  vsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  vsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
  },
  liveBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFF',
    marginRight: 6,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center',
    color: '#FF3B30',
    marginHorizontal: 4,
  },
  divider: {
    height: 1,
    marginHorizontal: 10,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    color: '#9E9E9E',
    fontSize: 12,
  },
  searchContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchInnerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingHorizontal: 15,
    height: 40,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: '#000',
    fontSize: 16,
  },
  closeSearch: {
    marginLeft: 10,
    padding: 5,
  },
  datePickerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  datePickerWrapper: {
    padding: 15,
  },
  datePicker: {
    width: '100%',
    backgroundColor: '#FFF',
  },
  clearDateButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    alignItems: 'center',
  },
  clearDateText: {
    color: '#FF3B30',
    fontWeight: 'bold',
  },
  selectedDateContainer: {
    padding: 10,
    marginHorizontal: 13,
    marginBottom: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  selectedDateText: {
    color: '#555',
    fontSize: 14,
    textAlign: 'center',
  },
  showAllButton: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#00BE76',
    borderRadius: 6,
    alignSelf: 'center',
  },
  showAllText: {
    color: 'white',
    fontWeight: 'bold',
  },
  noMatchesContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  noMatchesText: {
    color: '#888',
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 30,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
  },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#00BE76',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    zIndex: 20,
  },
  addMatchModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    zIndex: 30,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#00BE76',
    textAlign: 'center',
  },
  modalForm: {
    marginBottom: 20,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#00BE76',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});