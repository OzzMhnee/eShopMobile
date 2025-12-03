import { Product } from '@/type';
import { StyleSheet, Text, View, Dimensions, Image, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useRouter, useLocalSearchParams } from 'expo-router'
import CommonHeader from '@/components/CommonHeader';
import { AppColors } from '@/constants/theme';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getProduct } from '@/lib/api';
import { useFavoritesStore } from '@/store/favoriteStore';
import Toast from 'react-native-toast-message';
import { useCartStore } from '@/store/cartStore';
import Button from '@/components/Button';
import Rating from '@/components/Rating';

const { width } = Dimensions.get("window");

const SingleProductScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const { addItem } = useCartStore();
  const idNum = Number(id);
  const router = useRouter();

  // Remettre la quantité à 1 à chaque changement de produit
  useEffect(() => {
    setQuantity(1);
  }, [id]);

  // Optimisation : fetch uniquement si idNum est valide
  useEffect(() => {
    if (!idNum || isNaN(idNum)) {
      setError("Produit introuvable.");
      setProduct(null);
      return;
    }
    let isMounted = true;
    const fetchProductData = async () => {
      setLoading(true);
      try {
        const data = await getProduct(idNum);
        if (isMounted) {
          setProduct(data);
          setError(null);
        }
      } catch (error) {
        if (isMounted) {
          setError("Impossible de récupérer les données du produit");
          setProduct(null);
          console.log("Erreur lors de la récupération du produit", error);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProductData();
    return () => { isMounted = false; };
  }, [idNum]);

// Utilisation du useCallback pour éviter les rerenders inutiles
  const handleToggleFavorite = React.useCallback(() => {
    if (product) {
      toggleFavorite(product);
      Toast.show({
        type: isFavorite(product.id) ? 'success' : 'info',
        text1: isFavorite(product.id)
          ? 'Ajouté aux favoris'
          : 'Retiré des favoris',
        text2: product.title,
        visibilityTime: 1500,
      });
    }
  }, [product, isFavorite, toggleFavorite]);

  const handleAddToCart = React.useCallback(() => {
    if (product) {
      addItem(product, quantity);
      Toast.show({
        type: 'success',
        text1: 'Produit ajouté au panier',
        text2: product.title,
        visibilityTime: 1500,
      });
    }
  }, [product, quantity, addItem]);

if (loading) {
    return (
      <View style={styles.centered}>
        <LoadingSpinner fullScreen />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <Button
          title="Réessayer"
          onPress={() => setError(null)}
          style={{ marginTop: 16 }}
        />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Produit introuvable.</Text>
        <Button
          title="Retour à la boutique"
          onPress={ () =>  router.push('/') }
          style={{ marginTop: 16 }}
        />
      </View>
    );
  }

    const isFav = isFavorite(product.id);

  return (
    <View style={styles.container}>
      <CommonHeader isFav={isFav} handleToggleFavorite={handleToggleFavorite} />
      <View style={styles.content}>
        {/* Image produit */}
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="contain"
          accessibilityLabel={`Image du produit ${product.title}`} />
        {/* Titre et catégorie */}
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.title}>{product.title}</Text>
        {/* Note et nombre d'avis */}
        <View style={styles.ratingRow}>
          <Rating rating={product.rating.rate} count={product.rating.count} />
        </View>
        {/* Description avec affichage dynamique (expand/collapse) */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowFullDescription((prev) => !prev)}
          style={styles.descriptionTouchable}
        >
          <Text style={styles.description}>
            {showFullDescription || product.description.length <= 200
              ? product.description
              : product.description.slice(0, 200) + '...'}
            {product.description.length > 200 && (
              <Text style={styles.expandText}>
                {showFullDescription ? '  (Réduire)' : '  (Lire plus)'}
              </Text>
            )}
          </Text>
        </TouchableOpacity>
        {/* Prix et quantité */}
        <View style={styles.priceRow}>
          <Text style={styles.price}>€{product.price.toFixed(2)}</Text>
          <View style={styles.quantityContainer}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => setQuantity(q => Math.max(1, q - 1))}
              accessibilityLabel="Diminuer la quantité"
              accessibilityRole="button"
              disabled={quantity <= 1} >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => setQuantity(q => q + 1)}
              accessibilityLabel="Augmenter la quantité"
              accessibilityRole="button" >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Bouton ajouter au panier */}
        <Button
          title="Ajouter au panier"
          onPress={handleAddToCart}
          fullWidth
          style={styles.addToCartButton}
          accessibilityLabel={`Ajouter ${product.title} au panier`}
          disabled={quantity < 1}
        />
      </View>
    </View>
  );
};

export default SingleProductScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background.primary,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.background.primary,
  },
  errorText: {
    color: AppColors.error,
    fontSize: 16,
    textAlign: 'center',
    margin: 16,
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  image: {
    width: width * 0.6,
    height: width * 0.6,
    marginBottom: 16,
    backgroundColor: AppColors.background.secondary,
    borderRadius: 12,
  },
  category: {
    fontSize: 14,
    color: AppColors.text.tertiary,
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  descriptionTouchable: {
    width: '100%',
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: AppColors.text.secondary,
    marginBottom: 0,
    textAlign: 'center',
  },
  expandText: {
    color: AppColors.primary[500],
    fontSize: 14,
    fontWeight: 'bold',
  },
  priceRow: {
    position: 'absolute',
    bottom: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    color: AppColors.primary[600],
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  quantityButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: AppColors.primary[100],
    borderRadius: 6,
    marginHorizontal: 4,
  },
  quantityButtonText: {
    fontSize: 18,
    color: AppColors.primary[700],
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: 16,
    color: AppColors.text.primary,
    marginHorizontal: 8,
  },
  addToCartButton: {
    position: 'absolute',
    bottom: 20,
    marginTop: 16,
  },
});