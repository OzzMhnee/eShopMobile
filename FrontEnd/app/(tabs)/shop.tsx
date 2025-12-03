import {
  FlatList, Modal, Platform, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { AppColors } from "@/constants/theme";
import EmptyState from "../../components/EmptyState";
import Wrapper from "@/components/Wrapper";
import { AntDesign, Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useProductStore } from "@/store/productStore";
import LoadingSpinner from "@/components/LoadingSpinner";
import ProductCard from "@/components/ProductCard";

// Composant principal pour afficher la liste des produits du magasin
const ShopScreen = () => {
  // Récupération des paramètres de recherche et catégorie dans l'URL
  const { category: categoryParam } = useLocalSearchParams<{
    q?: string;
    category?: string; }>();
  console.log(categoryParam);
  // Extraction des méthodes et états du store produit (zustand ou autre)
  const { filteredProducts,
    selectedCategory,
    loading,
    error,
    fetchProducts,
    setCategory,
    sortProducts,
    fetchCategories,
    categories,
    products } = useProductStore();
  // État local pour afficher/masquer la modal de tri
  const [showShortModal, setShowShortModal] = useState(false);
  // État pour indiquer l'option de tri active (prix, note...)
  const [activeSortOption, setActiveSortOption] = useState<string | null>(null);
  // État pour savoir si un filtre est actif ou non
  const [isFilterActive, setIsFilterActive] = useState(false);

  // Hook d'effet appelé au montage du composant :
  // - Récupération des catégories et produits via le store
  // - Initialisation de la catégorie sélectionnée si spécifiée dans les params
  useEffect(() => {
    // Optimisation : ne fetch que si la liste est vide (évite les requêtes inutiles si déjà en cache)
    if (categories.length === 0) fetchCategories();
    if (products.length === 0) fetchProducts();
    if (categoryParam) {
      setCategory(categoryParam);
    }
    // fetchProducts, fetchCategories, setCategory, categoryParam, products.length, categories.length dans les dépendances
  }, [fetchProducts, fetchCategories, setCategory, categoryParam, products.length, categories.length]);

  console.log(loading);
  // Hook pour navigation entre écrans
  const router = useRouter();

  // Rendu de l'en-tête de la page avec :
  // - Le titre
  // - La barre de recherche naviguant vers l'écran recherche
  // - Un bouton pour ouvrir la modal de tri
  // - La liste horizontale des catégories sous forme de boutons
  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.title}>Tous les produits</Text>
        <View style={{ flexDirection: "row", width: "100%" }}>
          <TouchableOpacity style={styles.searchRow}
            onPress={() => router.push("/(tabs)/search")} >
            <View style={styles.searchContainer}>
              <View style={styles.searchInput}>
                <Text>Cherchez un produit...</Text>
              </View>
            </View>
            <View style={styles.searchButton}>
              <Ionicons name="search" size={20} color="white" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowShortModal(true)}
            style={[
              styles.sortOptionView,
              isFilterActive && styles.activeSortButton ]} >
            <AntDesign name="filter" size={20} color={AppColors.text.primary} />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer} >
          {/* Bouton "Tous" pour réinitialiser la catégorie */}
          <TouchableOpacity style={[
              styles.categoryButton,
              selectedCategory === null && styles.selectedCategory ]}
            onPress={() => setCategory(null)} >
            <Text style={[
                styles.categoryText,
                selectedCategory === null && styles.selectedCategoryText ]} >
              Tous
            </Text>
          </TouchableOpacity>
          {/* Boutons pour chaque catégorie disponible */}
          {categories?.map((category) => (
            <TouchableOpacity
              onPress={() => setCategory(category)}
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.selectedCategory,
              ]} >
              <Text style={[
                  styles.categoryText,
                  selectedCategory === category && styles.selectedCategoryText ]} >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };
  // Gestion du cas d'erreur dans la récupération des produits
  if (error) {
    return (
      <Wrapper>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Erreur: {error}</Text>
        </View>
      </Wrapper>
    );
  }

  // Gestion du tri des produits selon un critère donné
    const handleSort = (sortBy: "price-asc" | "price-desc" | "rating") => {
    // Appliquer le tri dans le store
    sortProducts(sortBy);
    // Mémoriser l'option de tri active
    setActiveSortOption(sortBy);
    // Fermer la modal de tri
    setShowShortModal(false);
    // Activer le filtre visuel
    setIsFilterActive(true);
  };

  // Réinitialisation des filtres et tri
  const handleResetFilter = () => {
    // Tri par défaut (prix croissant)
    sortProducts("price-asc");
    // Aucune option de tri active
    setActiveSortOption(null);
    // Fermer la modal
    setShowShortModal(false);
    // Désactiver l'indicateur de filtre
    setIsFilterActive(false);
  };

  return (
    <Wrapper>
      {renderHeader()}
      {loading ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <LoadingSpinner fullScreen />;
        </View>
      ) : filteredProducts?.length === 0 ? (
        <EmptyState
          type="search"
          message="Pas de produits trouvé dans votre recherche"
        />
      ) : ( <FlatList
          // Liste des produits filtrés à afficher
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          renderItem={({ item }) => (
            <ProductCard product={ item } customStyle={{ width: "100%" }} /> )}
          contentContainerStyle={styles.productsGrid}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={ false }
          ListEmptyComponent={ <View style={styles.footer} /> } />
      )}
      <Modal visible={ showShortModal }
        transparent
        animationType="fade"
        onRequestClose={ () => setShowShortModal(false) } >
        <TouchableOpacity style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={ () => setShowShortModal(false) } >
          <View style={ styles.modalContent }>
            <View style={ styles.modalHeader }>
              <Text style={ styles.modalTitle }>Trier par</Text>
              <TouchableOpacity onPress={ () => setShowShortModal(false) }>
                <AntDesign name="close"
                  size={24}
                  color={AppColors.text.primary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.sortOption}
              onPress={() => handleSort("price-asc")} >
              <Text style={[
                  styles.sortOptionText,
                  activeSortOption === "price-asc" && styles.activeSortText,
                ]} >
                Prix: Plus bas au plus élevé
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sortOption}
              onPress={() => handleSort("price-desc")} >
              <Text style={[
                  styles.sortOptionText,
                  activeSortOption === "price-desc" && styles.activeSortText,
                ]} >
                Prix: Plus élevé au plus bas
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sortOption}
              onPress={() => handleSort("rating")} >
              <Text style={[
                  styles.sortOptionText,
                  activeSortOption === "rating" && styles.activeSortText ]} >
                Meilleure note
              </Text>
            </TouchableOpacity>
            {/* Bouton visible uniquement si un filtre est actif */}
            {isFilterActive && (
              <TouchableOpacity
                style={styles.sortOption}
                onPress={handleResetFilter} >
                <Text style={[styles.sortOptionText, { color: AppColors.error }]} >
                  Supprimer les filtres
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </Wrapper>
  );
};

export default ShopScreen;

const styles = StyleSheet.create({
  header: {
    marginTop: Platform.OS === "android" ? 30 : 0,
    paddingBottom: 16,
    backgroundColor: AppColors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray[200],
  },
  title: {
    fontFamily: "Inter-Bold",
    fontSize: 24,
    color: AppColors.text.primary,
    marginBottom: 8,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    flex: 1,
    marginRight: 5,
  },
  searchContainer: {
    flex: 1,
  },
  searchInput: {
    backgroundColor: AppColors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: AppColors.gray[300],
    color: AppColors.text.primary,
  },
  searchInputStyle: {
    backgroundColor: AppColors.background.secondary,
    borderRadius: 8,
    borderColor: "transparent",
  },
  searchButton: {
    backgroundColor: AppColors.primary[500],
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    position: "absolute",
    right: 0,
  },
  sortButton: {
    backgroundColor: AppColors.background.secondary,
    borderRadius: 8,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  activeSortButton: {
    borderWidth: 1,
    borderColor: AppColors.error,
  },
  activeSortText: {
    color: AppColors.primary[600],
    fontWeight: "bold",
  },
  categoriesContainer: {
    paddingVertical: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: AppColors.background.secondary,
    marginRight: 8,
  },
  selectedCategory: {
    backgroundColor: AppColors.primary[500],
  },
  categoryText: {
    fontFamily: "Inter-Medium",
    fontSize: 14,
    color: AppColors.text.primary,
  },
  selectedCategoryText: {
    color: AppColors.background.primary,
  },
  productsGrid: {
    paddingHorizontal: 5,
    paddingTop: 16,
    paddingBottom: 50,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  productContainer: {
    width: "48%",
  },
  footer: {
    height: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: AppColors.background.primary,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 24,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: "Inter-SemiBold",
    fontSize: 18,
    color: AppColors.text.primary,
  },
  sortOptionView: {
    borderWidth: 1,
    borderColor: AppColors.gray[200],
    width: 45,
    height: 45,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sortOption: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray[200],
  },
  activeSortOption: {
    backgroundColor: AppColors.background.secondary,
  },
  sortOptionText: {
    fontFamily: "Inter-Regular",
    fontSize: 16,
    color: AppColors.text.primary,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  errorText: {
    fontFamily: "Inter-Medium",
    fontSize: 16,
    color: AppColors.error,
    textAlign: "center",
  },
});
