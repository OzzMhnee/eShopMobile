import { StyleSheet, Text, View, FlatList, TouchableOpacity } from 'react-native';
import React,  { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { AppColors } from '@/constants/theme';
import Wrapper from '@/components/Wrapper';
import { useProductStore } from '@/store/productStore';
import TextInput from '@/components/TextInput';
import { Ionicons, AntDesign } from '@expo/vector-icons';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import ProductCard from '@/components/ProductCard';

const SearchScreen = () => {
  // State pour la recherche et le timeout de debounce
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Récupération des méthodes et états du store produit
  const { searchProductsRealTime, filteredProducts, loading, error, fetchProducts } = useProductStore();

  // Charger les produits au montage si la liste est vide
  useEffect(() => {
    if (filteredProducts?.length === 0) {
      fetchProducts();
    }
    // Nettoyer le timeout à la destruction du composant
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
    // fetchProducts est stable avec Zustand, pas de risque de boucle
  }, [fetchProducts, filteredProducts?.length]);
  
  const router = useRouter();
  // Gestion de la recherche avec debounce (évite de spammer l'API)
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    if (text.length >= 3) {
      searchTimeoutRef.current = setTimeout(() => {
        searchProductsRealTime(text);
      }, 400); // debounce plus rapide pour une UX plus fluide
    } else {
      searchProductsRealTime("");
    }
  };

  // Réinitialiser la recherche
  const handleClearSearch = () => {
    setSearchQuery("");
    searchProductsRealTime("");
  };

  // Rendu de l'en-tête de la page de recherche
  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Recherche de produits</Text>
      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              value={searchQuery}
              onChangeText={handleSearchChange}
              placeholder="Rechercher un produit"
              style={styles.searchInput}
              inputStyle={styles.searchInputStyle}
              accessibilityLabel="Champ de recherche produit"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearSearch}
                accessibilityLabel="Effacer la recherche"
                accessibilityRole="button"
              >
                <AntDesign
                  name="close"
                  size={16}
                  color={AppColors.gray[500]}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
        <TouchableOpacity
          onPress={() => searchProductsRealTime(searchQuery)}
          style={styles.searchButton}
          accessibilityLabel="Lancer la recherche"
          accessibilityRole="button"
        >
          <Ionicons
            name="search"
            size={24}
            color={AppColors.background.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Wrapper>
      {renderHeader()}
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : searchQuery.length >= 3 && filteredProducts.length === 0 ? (
        <EmptyState
          type="search"
          message="Pas de produits correspondant"
        />
      ) : (
        <FlatList
          data={searchQuery.length >= 3 ? filteredProducts : []}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                // Navigue vers la fiche produit au clic sur la carte
                router.push(`/product/${item.id}`);
              }}
              activeOpacity={0.85}
              style={styles.productContainer}
              accessibilityRole="button"
              accessibilityLabel={`Voir le produit ${item.title}`}
            >
              <ProductCard
                product={item}
                customStyle={{ width: '100%' }}
              />
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.productsGrid}
          columnWrapperStyle={styles.columnWrapper}
          ListFooterComponent={<View style={styles.footer} />}
          ListEmptyComponent={
            searchQuery.length < 3 ? (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>
                  Saisissez au moins 3 lettres afin de lancer la recherche
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </Wrapper>
  );
};

export default SearchScreen;

const styles = StyleSheet.create({
  header : {
    paddingBottom: 16,
    backgroundColor: AppColors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray[200],
  },
  title : {
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    color: AppColors.text.primary,
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    // flex: 1,
  },
  searchContainer: {
    flex: 1,
  },
  inputWrapper: {
    position: "relative",
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    marginBottom: 0,
    flex: 1,
  },
  searchInputStyle: {
    backgroundColor: AppColors.background.secondary,
    borderRadius: 8,
    borderColor: 'transparent',
    paddingRight: 40,
  },
  clearButton: {
    position: 'absolute',
    right: 12,
    height: 24,
    width: 24,
    borderRadius: 12,
    backgroundColor: AppColors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  searchButton: {
    backgroundColor: AppColors.primary[500],
    borderRadius: 8,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  productsGrid: {
    paddingHorizontal: 8,
    paddingTop: 16,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  productContainer: {
    width: "48%",
    marginBottom: 16,
  },
  footer: {
    height: 100,
  },
  errorContainer: {
    // flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: AppColors.error,
    fontSize: 16,
    textAlign: 'center',
  },
  emptyStateContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: AppColors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
})