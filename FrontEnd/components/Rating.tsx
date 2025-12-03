///test, juste copié collé de cours jrm


import { StyleSheet, Text, View } from 'react-native'
import React from 'react';
import { AntDesign, Feather } from '@expo/vector-icons';
import { AppColors } from '@/constants/theme';

interface RatingProps {
    rating:number;
    count?:number;
    size?:number;
    showCount?:boolean;
}

const Rating: React.FC<RatingProps> = ({
  rating,
  count,
  size = 16,
  showCount = true,
}) => {
  // Arrondir la note à la demi-étoile la plus proche
  const roundedRating = Math.round(rating * 2) / 2;

  // Générer les icônes d'étoiles (pleines, demi, vides)
  const renderStars = () => {
    const stars = [];
    // Pleines
    for (let i = 1; i <= Math.floor(roundedRating); i++) {
      stars.push(
        <AntDesign
          name="star"
          key={`star-full-${i}`}
          size={size}
          color={AppColors.accent[500]}
        />
      );
    }
    // Demi-étoile si besoin
    if (roundedRating % 1 !== 0) {
      // Utilise une icône de demi-étoile si disponible, sinon une étoile vide stylisée
      stars.push(
        <AntDesign
          name="star"
          key="star-half"
          size={size}
          color={AppColors.accent[500]}
          style={{ opacity: 0.5 }} // Affiche la demi-étoile avec une opacité réduite
        />
      );
    }
    // Vides
    const emptyStars = 5 - Math.ceil(roundedRating);
    for (let i = 1; i <= emptyStars; i++) {
      stars.push(
        <Feather
          name="star"
          key={`star-empty-${i}`}
          size={size}
          color={AppColors.gray[300]}
        />
      );
    }
    return stars;
  };

  return (
    <View style={styles.container} accessibilityLabel={`Note : ${rating} sur 5`}>
      <View style={styles.starsContainer}>{renderStars()}</View>
      {showCount && count !== undefined && (
        <Text style={styles.count}>({count})</Text>
      )}
    </View>
  );
};


const styles = StyleSheet.create({
  count: {
    marginLeft: 4,
    fontSize: 14,
    color: AppColors.text.secondary,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: "center",
  },
  container: {
    flexDirection: 'row',
    alignItems: "center",
  }
});

export default Rating