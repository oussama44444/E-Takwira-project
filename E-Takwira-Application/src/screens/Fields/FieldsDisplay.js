import React, { useCallback,useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, ScrollView, Text, Image, TextInput, TouchableOpacity, ActivityIndicator, Modal, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import fieldService from '../../api/fieldService';
import userService from '../../api/userService';
import favoritesService from '../../services/favoritesService';

// Icon Components
const LocationIcon = ({ style }) => <Ionicons name="location-outline" size={16} color="#000000" style={style} />;
const SearchIcon = ({ style }) => <Ionicons name="search" size={20} color="#666" style={style} />;
const StarIcon = ({ style }) => <Ionicons name="star" size={14} color="#00BE76" style={style} />;
const HeartIcon = ({ filled, style }) => (
  <Ionicons 
    name={filled ? "heart" : "heart-outline"} 
    size={20} 
    color={filled ? "#fff" : "#00BE76"} 
    style={style}
  />
);
const EmptyHeartIcon = ({ style }) => <Ionicons name="heart-outline" size={50} color="#ccc" style={style} />;
const SearchEmptyIcon = ({ style }) => <Ionicons name="search-outline" size={50} color="#ccc" style={style} />;
const ChevronDownIcon = ({ color, style }) => <Ionicons name="chevron-down" size={20} color={color} style={style} />;
const WelcomeIcon = ({ style }) => <Ionicons name="person-outline" size={16} color="#000000" style={style} />;

const generateRandomRating = () => {
  return (Math.random() * (5.0 - 3.0) + 3.0).toFixed(1);
};

const FieldsDisplay = ({ showOnlyFavorites = false, refreshControl, onFieldPress, favorites }) => {
  const navigation = useNavigation();
  const [fields, setFields] = useState([]);
  const [filteredFields, setFilteredFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedPlayers, setSelectedPlayers] = useState('all');
  const [showLocationFilter, setShowLocationFilter] = useState(false);
  const [showPlayersFilter, setShowPlayersFilter] = useState(false);
const [localFavorites, setLocalFavorites] = useState(favorites !== undefined ? favorites : {});
  const [userProfile, setUserProfile] = useState({
    firstname: '',
    city: ''
  });
  

  const locations = ['all', 'tunis', 'ariana', 'béja', 'ben arous', 'bizerte', 'gabès', 'gafsa', 
    'jendouba', 'kairouan', 'kasserine', 'kebili', 'kef', 'mahdia', 'manouba', 'médenine', 
    'monastir', 'nabeul', 'sfax', 'sidi bouzid', 'siliana', 'tataouine', 'tozeur', 'zaghouan'];
  const playerCounts = ['all', '8', '10', '12', '14', '16', '18', '20', '22'];
  // Sync localFavorites with favorites prop
useEffect(() => {
  if (favorites !== undefined) {
    setLocalFavorites(favorites);
  }
}, [favorites]);

  // Optimistic update for heart icon
  const handleFavorite = async (fieldId) => {
    setLocalFavorites(prev => ({
      ...prev,
      [fieldId]: !prev[fieldId]
    }));
    await favoritesService.toggleFavorite(fieldId);
  };
  useEffect(() => {
  const fetchFields = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fieldService.getAllFields();
      const fieldsWithRatings = data.map((field) => ({
        ...field,
        rating: generateRandomRating(),
      }));
      setFields(fieldsWithRatings);
      setFilteredFields(fieldsWithRatings);
    } catch (error) {
      console.error('Error fetching fields:', error);
      setError('Failed to load fields. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  fetchFields();
}, []);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const profile = await userService.getUserProfile();
        setUserProfile(profile);
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    };
    fetchUserProfile();
  }, []);
  const displayedFields = showOnlyFavorites
    ? filteredFields.filter(field => localFavorites[field._id])
    : filteredFields;
 
 



  const handleSearch = (text) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setFilteredFields(fields);
      return;
    }

    const searchResults = fields.filter(field => 
      field?.name?.toLowerCase().includes(text.toLowerCase()) || 
      field?.city?.toLowerCase().includes(text.toLowerCase())
    );

    setFilteredFields(searchResults);
  };

  const handleFilter = (filter) => {
    setSelectedFilter(filter);
    applyFilters(fields);
  };

  const handleLocationChange = (location) => {
  setSelectedLocation(location);
};

const handlePlayersChange = (players) => {
  setSelectedPlayers(players);
};
useEffect(() => {
  // Only load from storage if favorites prop is NOT provided (main tab)
  if (favorites === undefined) {
    const loadFavorites = async () => {
      const favs = await favoritesService.getFavorites();
      setLocalFavorites(favs);
    };
    loadFavorites();
  }
}, []); 
useFocusEffect(
  useCallback(() => {
    if (favorites === undefined) {
      const loadFavorites = async () => {
        const favs = await favoritesService.getFavorites();
        setLocalFavorites(favs);
      };
      loadFavorites();
    }
  }, [favorites])
);
// UseEffect to apply filters when any filter changes
useEffect(() => {
  let result = [...fields];

  if (selectedLocation !== 'all') {
    result = result.filter(field => 
      field?.city?.toLowerCase() === selectedLocation.toLowerCase()
    );
  }

  if (selectedPlayers !== 'all') {
    result = result.filter(field => 
      field?.idealNumberOfPlayers === parseInt(selectedPlayers)
    );
  }

  if (searchQuery.trim()) {
    result = result.filter(field =>
      field?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      field?.city?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  setFilteredFields(result);
}, [fields, selectedLocation, selectedPlayers, searchQuery]);

  const handleFieldPress = (field) => {
  if (onFieldPress) {
    onFieldPress(field, localFavorites[field._id] || false);
  } else {
    navigation.navigate('FieldCard', {
      field,
      isFavorite: localFavorites[field._id] || false
    });
  }
};


  const renderFieldImage = (field) => {
    if (!field.images || field.images.length === 0) {
      return null;
    }
    return (
      <Image
        source={{ uri: field.images[0] }}
        style={{
          height: 116,
          marginBottom: 4,
          marginHorizontal: 17,
          width: '90%',
        }}
        resizeMode="cover"
      />
    );
  };

  const renderLoadingSkeletons = () => {
    return Array(3).fill(0).map((_, index) => (
      <View 
        key={index} 
        style={{
          marginBottom: 15,
          marginHorizontal: 17,
          backgroundColor: '#f5f5f5',
          borderRadius: 8,
          overflow: 'hidden'
        }}
      >
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 5,
          marginHorizontal: 10,
          marginTop: 10
        }}>
          <View style={{
            backgroundColor: '#e0e0e0',
            height: 16,
            width: '60%',
            borderRadius: 4
          }} />
        </View>
        <View style={{
          height: 116,
          marginBottom: 4,
          marginHorizontal: 17,
          backgroundColor: '#e0e0e0',
          width: '90%',
        }} />
        <View style={{
          height: 1,
          backgroundColor: "#DDDDDD",
          marginBottom: 10,
          marginHorizontal: 17,
        }} />
      </View>
    ));
  };

  const FilterModal = ({ visible, onClose, title, options, selectedValue, onSelect }) => (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'flex-end',
        }}
        onPress={onClose}
      >
        <View style={{
          backgroundColor: 'white',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: 20,
          maxHeight: '60%',
        }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 15 }}>{title}</Text>
          <ScrollView>
            {options.map((option) => (
              <TouchableOpacity
                key={option}
                style={{
                  padding: 15,
                  borderBottomWidth: 1,
                  borderBottomColor: '#eee',
                  backgroundColor: selectedValue === option ? '#e8f7f0' : 'white',
                }}
                onPress={() => {
                  onSelect(option);
                  onClose();
                }}
              >
                <Text style={{
                  color: selectedValue === option ? '#00BE76' : '#000',
                  textTransform: 'capitalize'
                }}>
                  {option === 'all' ? `All ${title}` : option}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderFilters = () => (
    <View style={{
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      marginVertical: 10,
    }}>
      <TouchableOpacity
        onPress={() => setShowLocationFilter(true)}
        style={{
          backgroundColor: selectedLocation !== 'all' ? '#00BE76' : '#fff',
          padding: 12,
          borderRadius: 8,
          flex: 0.48,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{
          color: selectedLocation !== 'all' ? '#fff' : '#00BE76',
          textTransform: 'capitalize'
        }}>
          {selectedLocation === 'all' ? 'All Locations' : selectedLocation}
        </Text>
        <ChevronDownIcon color={selectedLocation !== 'all' ? '#fff' : '#00BE76'} />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setShowPlayersFilter(true)}
        style={{
          backgroundColor: selectedPlayers !== 'all' ? '#00BE76' : '#fff',
          padding: 12,
          borderRadius: 8,
          flex: 0.48,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{
          color: selectedPlayers !== 'all' ? '#fff' : '#00BE76',
        }}>
          {selectedPlayers === 'all' ? 'All Players' : `${selectedPlayers} Players`}
        </Text>
        <ChevronDownIcon color={selectedPlayers !== 'all' ? '#fff' : '#00BE76'} />
      </TouchableOpacity>

      <FilterModal
        visible={showLocationFilter}
        onClose={() => setShowLocationFilter(false)}
        title="Locations"
        options={locations}
        selectedValue={selectedLocation}
        onSelect={handleLocationChange}
      />

      <FilterModal
        visible={showPlayersFilter}
        onClose={() => setShowPlayersFilter(false)}
        title="Players"
        options={playerCounts}
        selectedValue={selectedPlayers}
        onSelect={handlePlayersChange}
      />
    </View>
  );

  const renderEmptyFavorites = () => {
    if (showOnlyFavorites && (!filteredFields || filteredFields.length === 0)) {
      return (
        <View style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 50,
          paddingHorizontal: 20
        }}>
          <EmptyHeartIcon />
          <Text style={{
            fontSize: 16,
            color: '#666',
            textAlign: 'center',
            marginTop: 10
          }}>
            No favorites added yet
          </Text>
          <Text style={{
            fontSize: 14,
            color: '#999',
            textAlign: 'center',
            marginTop: 5
          }}>
            Go to Stadiums tab to add some favorites
          </Text>
        </View>
      );
    }
    return null;
  };

  return (
    <SafeAreaView 
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: "#FFFFFF" }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#BCFFE5" />
      
      <ScrollView 
        style={{ flex: 1 }}
        refreshControl={refreshControl}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <LinearGradient colors={["#BCFFE5", "#FFFFFF"]} style={{ padding: 16, marginBottom: 18 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
            <View>
              <Text style={{ color: "#525252", fontSize: 14 }}>YOUR LOCATION</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                <LocationIcon style={{ marginRight: 4 }} />
                <Text style={{ color: "#000000", fontSize: 16, fontWeight: "bold" }}>
                  {userProfile.city || 'Loading...'}
                </Text>
              </View>
            </View>
            <View>
              <Text style={{ color: "#525252", fontSize: 14 }}>WELCOME BACK!</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                <WelcomeIcon style={{ marginRight: 4 }} />
                <Text style={{ color: "#000000", fontSize: 16, fontWeight: "bold" }}>
                  {userProfile.firstname || 'Loading...'}
                </Text>
              </View>
            </View>
          </View>

          <View style={{
            flexDirection: 'row',
            backgroundColor: '#fff',
            borderRadius: 10,
            padding: 10,
            marginBottom: 10,
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}>
            <SearchIcon style={{ marginRight: 10 }} />
            <TextInput
              placeholder="Search stadiums..."
              value={searchQuery}
              onChangeText={handleSearch}
              style={{ flex: 1 }}
            />
          </View>

          {renderFilters()}
        </LinearGradient>

        {!showOnlyFavorites && (
          <View style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 6,
            marginBottom: 10,
            marginHorizontal: 9,
          }}>
            <Text style={{
              color: "#000000",
              fontSize: 14,
              fontWeight: "bold",
              flex: 1,
            }}>All STADIUMS</Text>
          </View>
        )}

        {isLoading ? (
          <View>
            <ActivityIndicator size="large" color="#00BE76" style={{ marginVertical: 20 }} />
            {renderLoadingSkeletons()}
          </View>
        ) : error ? (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
          </View>
        ) : filteredFields.length === 0 && searchQuery.trim() !== '' ? (
          <View style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 50,
            paddingHorizontal: 20
          }}>
            <SearchEmptyIcon />
            <Text style={{
              fontSize: 16,
              color: '#666',
              textAlign: 'center',
              marginTop: 10
            }}>
              No fields found matching "{searchQuery}"
            </Text>
          </View>
        ) : renderEmptyFavorites() || (
          displayedFields.map((field, index) => (
            <TouchableOpacity 
              key={field._id || index} 
              style={{
                marginBottom: 15,
                marginHorizontal: 17,
                backgroundColor: '#fff',
                borderRadius: 10,
                elevation: 3,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
              }}
              onPress={() => handleFieldPress(field)}
            >
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 5,
                marginHorizontal: 10,
                paddingVertical: 10,
              }}>
                <Text style={{
                  color: "#000000",
                  fontSize: 12,
                  fontWeight: "bold",
                  flex: 1,
                }}>{field.name}</Text>
                
               <TouchableOpacity
  onPress={(e) => {
    e.stopPropagation();
    handleFavorite(field._id);
  }}
  style={{
    padding: 5,
    backgroundColor: localFavorites[field._id] ? '#00BE76' : '#e8f7f0',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00BE76',
  }}
>
  <HeartIcon filled={localFavorites[field._id]} />
</TouchableOpacity>
              </View>

              {renderFieldImage(field)}

              <View style={{
                height: 1,
                backgroundColor: "#DDDDDD",
                marginBottom: 10,
                marginHorizontal: 17,
              }} />

              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 10,
                marginHorizontal: 17,
                justifyContent: 'space-between'
              }}>
                <Text style={{
                  color: "#9F9F9F",
                  fontSize: 10,
                }}>{field.city}</Text>
                
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center',
                  }}>
                    <StarIcon />
                    <Text style={{ 
                      marginLeft: 4,
                      color: '#666',
                      fontSize: 12,
                      fontWeight: '500'
                    }}>{field.rating}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default FieldsDisplay;