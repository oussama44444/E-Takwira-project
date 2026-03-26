import React ,{ useState ,useEffect}from "react";
import { ActivityIndicator,Switch } from 'react-native';
import { 
  SafeAreaView, 
  View, 
  ScrollView, 
  Text, 
  Image, 
  TouchableOpacity, 
  Platform,
  Dimensions ,
  Modal
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import matchService from "../../api/matchService";
const PlayerMarker = ({ player, coordinates, onPress }) => (
  <TouchableOpacity
    style={[styles.playerMarker, { left: `${coordinates.x}%`, top: `${coordinates.y}%` }]}
    onPress={() => onPress(player)}
    activeOpacity={0.8}
  >
    <Text style={styles.playerNumber}>{player.number}</Text>
    <Text style={styles.playerPosition}>{player.position}</Text>
  </TouchableOpacity>
);
export default function MatchDetails() {
  const route = useRoute();
  const navigation = useNavigation();
  const { match } = route.params;
  const [showHomeTeam, setShowHomeTeam] = useState(true);
    const [lineup, setLineup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
const [modalVisible, setModalVisible] = useState(false);
   useEffect(() => {
    fetchLineup();
  }, [match.id]);
const fetchLineup = async () => {
    try {
      setLoading(true);
      const data = await matchService.getLineup(match.id);
      setLineup(data.lineups);
      setError(null);
    } catch (err) {
      console.error("Error fetching lineup:", err);
      setError("Failed to load lineup");
    } finally {
      setLoading(false);
    }
  };

  const renderLineup = () => {
  if (loading) {
    return <Text style={styles.loadingText}>Loading lineup...</Text>;
  }

  if (error) {
    return <Text style={styles.errorText}>{error}</Text>;
  }

  const currentTeam = showHomeTeam ? lineup?.homeTeam : lineup?.awayTeam;
  if (!currentTeam) {
    return <Text style={styles.noLineupText}>No lineup available</Text>;
  }

  // Pass onPress to PlayerMarker
  return currentTeam.mainLineup?.map((player) => (
    <PlayerMarker 
      key={player.id}
      player={player}
      coordinates={player.coordinates}
      onPress={(p) => {
        setSelectedPlayer(player);
        setModalVisible(true);
      }}
    />
  ));
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <LinearGradient
          colors={["#BCFFE5", "#FFFFFF"]}
          style={styles.gradientContainer}
        >
          {/* Back Button */}
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={24} color="#00BE76" />
          </TouchableOpacity>
          <View style={styles.headerContainer}>
  <Text style={styles.matchName}>
    {match.name || "Match Details"}
  </Text>
   <Text style={styles.matchDescription}>
    {match.description}
  </Text>
</View>
<Modal
  visible={modalVisible}
  transparent
  animationType="fade"
  onRequestClose={() => setModalVisible(false)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Player Info</Text>
      <Text style={styles.modalText}>
        Name: {selectedPlayer?.name || "N/A"}
      </Text>
      <Text style={styles.modalText}>
        Email: {selectedPlayer?.email || "N/A"}
      </Text>
      <Text style={styles.modalText}>
  Position: {selectedPlayer?.positionFull || selectedPlayer?.position || "N/A"}
</Text>
      <TouchableOpacity
        style={styles.closeModalButton}
        onPress={() => setModalVisible(false)}
      >
        <Text style={styles.closeModalButtonText}>Close</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
          {/* Match Content */}
          <View style={styles.matchContentContainer}>
            {/* Home Team */}
            <View style={styles.teamContainer}>
              <Image 
                source={{ uri: match.homeLogo }}
                style={styles.teamLogo}
                resizeMode="contain"
              />
              <Text style={styles.teamName}>
                {match.homeTeam}
              </Text>
            </View>

            {/* Score/Time */}
            <View style={styles.scoreContainer}>
              {match.isLive ? (
                <>
                  <Text style={styles.liveText}>LIVE</Text>
                  <Text style={styles.scoreText}>
                    {match.homeScore} - {match.awayScore}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.timeText}>
                    {new Date(match.date).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Text>
                  <Text style={styles.dateText}>
                    {new Date(match.date).toLocaleDateString()}
                  </Text>
                </>
              )}
            </View>

            {/* Away Team */}
            <View style={styles.teamContainer}>
              <Image 
                source={{ uri: match.awayLogo }}
                style={styles.teamLogo}
                resizeMode="contain"
              />
              <Text style={styles.teamName}>
                {match.awayTeam}
              </Text>
            </View>
          </View>

          {/* Stadium Info */}
          <View style={styles.venueContainer}>
            <Text style={styles.venueLabel}>Stadium</Text>
            <Text style={styles.venueText}>
              {match.stadium}
            </Text>
          </View>

          {/* Match Details Tabs */}
          <View style={styles.tabsContainer}>
            <TouchableOpacity>
              <LinearGradient
                colors={["#00BE76", "#000000"]}
                style={styles.lineupButton}
              >
                <Text style={styles.lineupButtonText}>Line Up</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Team Switch */}
           <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>
            {showHomeTeam ? match.homeTeam : match.awayTeam}
          </Text>
          <Switch
            value={showHomeTeam}
            onValueChange={setShowHomeTeam}
            trackColor={{ false: "#00BE76", true: "#000000" }}
            thumbColor={showHomeTeam ? "#00BE76" : "#000000"}
          />
        </View>


          <View style={styles.lineupContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#00BE76" />
              <Text style={styles.loadingText}>Loading lineup...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : (
            <View style={styles.fieldContainer}>
              <Image
                source={require('../../../assets/football-field.png')}
                style={styles.fieldBackground}
                resizeMode="cover"
              />
              {renderLineup()}
              {lineup && (
                <View style={styles.substitutesContainer}>
                  <Text style={styles.substitutesTitle}>Substitutes</Text>
                  {(showHomeTeam ? lineup.homeTeam : lineup.awayTeam)?.substitutes?.map((sub) => (
                    <Text key={sub.id} style={styles.substituteText}>
                      {sub.name} ({sub.position})
                    </Text>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>

        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  
  gradientContainer: {
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  tabsContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // Centers horizontally
    marginTop: 20,
    marginBottom: 24,
  },
modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.4)',
  justifyContent: 'center',
  alignItems: 'center',
},
modalContent: {
  backgroundColor: '#fff',
  borderRadius: 12,
  padding: 24,
  alignItems: 'center',
  minWidth: 250,
},
modalTitle: {
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 12,
},
modalText: {
  fontSize: 16,
  marginBottom: 8,
},
closeModalButton: {
  marginTop: 16,
  backgroundColor: '#00BE76',
  paddingHorizontal: 24,
  paddingVertical: 8,
  borderRadius: 8,
},
closeModalButtonText: {
  color: '#fff',
  fontWeight: 'bold',
  fontSize: 16,
},
  // Replace both lineupButton styles with this one
  lineupButton: {
    borderRadius: 23,
    paddingVertical: 14,
    paddingHorizontal: 40,
    alignSelf: 'center', // Centers the button itself
    minWidth: 160, // Gives consistent width
  },

  lineupButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center', // Centers the text
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    paddingHorizontal: 20,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
    color: '#000000',
  },
  lineupContainer: {
    marginTop: 20,
    height: 500,
    width: '100%',
    backgroundColor: '#F6F6F6',
    borderRadius: 10,
    overflow: 'hidden',
  },
 fieldContainer: {
  flex: 1,
  position: 'relative',
  // Remove or reduce paddingBottom if not needed
  // paddingBottom: 100,
  minHeight: 400, // or whatever minimum you want
  height: '100%',
  width: '100%',
   paddingBottom: 60,
},
fieldBackground: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
  opacity: 0.9,
  resizeMode: 'cover', // This is for ImageBackground, but for <Image> use the prop
},
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF3B30',
    textAlign: 'center',
    fontSize: 14,
  },
  substitutesContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.8)',
    padding: 10,
    maxHeight: '30%', // Limit height to 30% of container
    borderTopWidth: 1,
    borderTopColor: '#00BE76',
  },
  substitutesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#000',
    textAlign: 'center',
  },
  substituteText: {
    fontSize: 11,
    color: '#333',
    marginVertical: 2,
    textAlign: 'center',
  },
  playerMarker: {
    position: 'absolute',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#00BE76',
  },
  playerName: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  playerPosition: {
    fontSize: 8,
    color: '#666',
  },
   matchName: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8, // Add space between title and description
  },
  matchDescription: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
    fontStyle: 'italic'
  },
  backButton: {
    padding: 10,
    marginBottom: 20,
  },
  matchContentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  teamContainer: {
    alignItems: 'center',
    flex: 1,
  },
  teamLogo: {
    width: 80,
    height: 80,
  },
  teamName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
    flex: 1,
  },
  liveText: {
    color: '#FF3B30',
    fontWeight: 'bold',
    fontSize: 16,
  },
  scoreText: {
    fontSize: 32,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  timeText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  dateText: {
    marginTop: 5,
    color: '#666',
  },
  venueContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  venueLabel: {
    fontSize: 16,
    color: '#666',
  },
  venueText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },

  tabText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
    marginVertical: 14,
    marginHorizontal: 20,
  },
  lineupButton: {
    borderRadius: 23,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  lineupButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
};