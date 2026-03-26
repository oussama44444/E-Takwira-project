import React, { useState } from "react";
import { View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import FieldCardStyle from "./FieldCardStyle";
import favoritesService from '../../services/favoritesService';

const FieldCard = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { field, isFavorite: initialFavorite, fromFavorites } = route.params; // Add fromFavorites param
  const [isFavorite, setIsFavorite] = useState(initialFavorite);

const handleGoBack = () => {
  if (fromFavorites) {
    navigation.navigate('Favorites', { refresh: true });
  } else {
    navigation.goBack();
  }
};

  const handleFavorite = async () => {
    try {
      const newFavorites = await favoritesService.toggleFavorite(field._id);
      setIsFavorite(newFavorites[field._id]); // Update the local state
      console.log('Favorite status updated:', newFavorites[field._id]);
    } catch (error) {
      console.error('Error updating favorite:', error);
    }
  };
  return (
    <FieldCardStyle 
      field={field}
      onBack={handleGoBack}
      isFavorite={isFavorite}
      onFavoriteChange={handleFavorite}
    />
  );
};

export default FieldCard;
