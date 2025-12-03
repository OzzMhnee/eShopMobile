import { FlatList, StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React, { useCallback } from 'react'
import { useRouter } from 'expo-router'
import { useFavoritesStore } from '@/store/favoriteStore'
import HomeHeader from '@/components/HomeHeader'
import { AppColors } from '@/constants/theme'
import Wrapper from '@/components/Wrapper'
import ProductCard from '@/components/ProductCard'
import EmptyState from '@/components/EmptyState'

const FavoriteScreen = () => {
  const router = useRouter();
  const { favoriteItems, resetFavorite } = useFavoritesStore();

  // Navigation vers la fiche produit (optimisé avec useCallback)
  const navigateToProduct = useCallback((productId: number) => {
    router.push(`/product/${productId}`);
  }, [router]);

  // Affichage si aucun favori
  if (favoriteItems.length === 0) {
    return (
      <Wrapper>
        <HomeHeader />
        <EmptyState
          type='favorites'
          message="Vous n'avez pas encore de produits favoris."
          actionLabel="Parcourir les produits"
          onAction={() => router.push('/')}
        />
      </Wrapper>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: AppColors.background.primary }}>
      <HomeHeader />
      <Wrapper>
        <View style={styles.headerView}>
          <View style={styles.header}>
            <Text style={styles.title}>Mes Favoris</Text>
            <Text style={styles.itemCount}>{favoriteItems.length} produits</Text>
          </View>
          <TouchableOpacity onPress={resetFavorite}>
            <Text style={styles.resetText}>Tout supprimer</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={favoriteItems}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          renderItem={({ item }) => (
            <View style={styles.productContainer}>
              <ProductCard
                product={item}
                compact={false}
                customStyle={styles.productCard}
                // On gère la navigation au clic sur la carte
                onPress={() => navigateToProduct(item.id)}
              />
            </View>
          )}
          contentContainerStyle={styles.productsGrid}
          columnWrapperStyle={styles.columnWrapper}
          ListFooterComponent={<View style={styles.footer} />}
        />
      </Wrapper>
    </View>
  );
};

export default FavoriteScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background.primary,
  },
  headerView: {
    paddingBottom: 5,
    backgroundColor: AppColors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray[200],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  header: {},
  productCard: {
    width: '100%',
  },
  resetText: {
    color: AppColors.error,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 20,
    color: AppColors.text.primary,
  },
  itemCount: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: AppColors.text.secondary,
    marginTop: 2, 
  },
  productsGrid: { 
    paddingTop: 10,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  productContainer: {
    width: '48%',
  },
  footer: {
    height: 100,
  },
})