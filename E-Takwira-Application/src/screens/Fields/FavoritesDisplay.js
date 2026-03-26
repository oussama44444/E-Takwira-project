import React, { useState, useCallback, useEffect } from 'react';
import { View, RefreshControl } from 'react-native';
import FieldsDisplay from './FieldsDisplay';
import favoritesService from '../../services/favoritesService';
import { useFocusEffect } from '@react-navigation/native';
const FavoritesDisplay = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState({});

    const fetchFavorites = async () => {
    const loadedFavorites = await favoritesService.getFavorites();
    setFavorites(loadedFavorites);
  };

  useFocusEffect(
    useCallback(() => {
      fetchFavorites();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchFavorites().finally(() => setRefreshing(false));
  }, []);
useFocusEffect(
  useCallback(() => {
    fetchFavorites();
    // Optionally clear the refresh param so it doesn't trigger again
    if (navigation?.setParams) navigation.setParams({ refresh: false });
  }, [navigation?.route?.params?.refresh])
);

  const handleFieldPress = (field, isFavorite) => {
    navigation.navigate('FieldCard', { 
      field, 
      isFavorite,
      fromFavorites: true, // Add this flag
    });
  };

  return (
    <View style={{ flex: 1 }}>
    <FieldsDisplay 
  showOnlyFavorites={true}
  favorites={favorites} // Pass the updated favorites
  refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  }
  onFieldPress={handleFieldPress}
/>
    </View>
  );
};

export default FavoritesDisplay;