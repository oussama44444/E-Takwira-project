import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@favorites';
const getFavorites = async () => {
  try {
    const favorites = await AsyncStorage.getItem(FAVORITES_KEY);
    const parsed = favorites ? JSON.parse(favorites) : {};
    console.log('Loaded favorites:', parsed);
    return parsed;
  } catch (error) {
    console.error('Error loading favorites:', error);
    return {};
  }
};

const toggleFavorite = async (fieldId) => {
  try {
    const favorites = await getFavorites();
    const newFavorites = {
      ...favorites,
      [fieldId]: !favorites[fieldId], // Toggle the favorite status
    };

    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    return newFavorites;
  } catch (error) {
    console.error('Error toggling favorite:', error);
    throw error;
  }
};
export default {
  getFavorites,
  toggleFavorite
};
