import { StyleSheet, Text, View,
  Image, TouchableOpacity } from 'react-native'
import React from 'react'
import { Product } from '@/type'
import { useRouter } from 'expo-router'
import { useCartStore } from '@/store/cartStore'
import { AppColors } from '@/constants/theme'
import { AntDesign } from '@expo/vector-icons'
import Toast from 'react-native-toast-message'

interface CartItemProps {
  product: Product;
  quantity: number;
}

const CartItem: React.FC<CartItemProps> = ({ product, quantity }) => {

  const router = useRouter();
  const { updateQuantity, removeItem } = useCartStore();

  const handlePress = () => {
    router.push(`/product/${product.id}` as any);
  };

  const handleDescreaseQuantity = () => {
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
      Toast.show({
        type: 'success',
        text1: `Quantité diminuée`,
        text2: `La quantité de "${product.title}" est maintenant de ${quantity - 1}.`,
        visibilityTime: 2000,
      });
    } else {
      removeItem(product.id);
      Toast.show({
        type: 'info',
        text1: `Produit supprimé`,
        text2: `"${product.title}" a été retiré du panier.`,
        visibilityTime: 2000,
      });
    }
  };

  const handleIncreaseQuantity = () => {
    updateQuantity(product.id, quantity + 1);
    Toast.show({
      type: 'success',
      text1: `Quantité augmentée`,
      text2: `La quantité de "${product.title}" est maintenant de ${quantity + 1}.`,
      visibilityTime: 2000,
    });
  };

  const handleRemoveItem = () => {
    removeItem(product.id);
    Toast.show({
      type: 'info',
      text1: `Produit supprimé`,
      text2: `"${product.title}" a été retiré du panier.`,
      visibilityTime: 2000,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        <TouchableOpacity
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Voir le détail du produit ${product.title}`}
        >
          <Image source={{ uri: product.image }} style={styles.image} resizeMode="contain" />
        </TouchableOpacity>
      </View>
      <View style={styles.details}>
        <TouchableOpacity
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Voir le détail du produit ${product.title}`} >
          <Text style={styles.title} numberOfLines={2}>{product.title}</Text>
        </TouchableOpacity>
        <Text style={styles.price}>€{product.price.toFixed(2)}</Text>
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            onPress={handleDescreaseQuantity}
            accessibilityRole="button"
            accessibilityLabel="Diminuer la quantité"
            style={styles.quantityButton}
          >
            <AntDesign name="minus" size={16} color={AppColors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.quantity}>{quantity}</Text>
          <TouchableOpacity
            onPress={handleIncreaseQuantity}
            accessibilityRole="button"
            accessibilityLabel="Augmenter la quantité"
            style={styles.quantityButton}
          >
            <AntDesign name="plus" size={16} color={AppColors.text.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleRemoveItem}
            accessibilityRole="button"
            accessibilityLabel="Retirer l'article du panier"
            style={styles.removeButton} >
            <AntDesign name="delete" size={16} color={AppColors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

export default CartItem

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: AppColors.background.primary,
        borderRadius: 8,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1},
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
        borderWidth: 1,
        borderColor:AppColors.primary[200],
        alignItems: 'center',
    },
    imageContainer: {
        width: 80,
        height: 80,
        backgroundColor: AppColors.background.secondary,
        borderRadius: 8,
        overflow: 'hidden',
        marginRight: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: 70,
        height: 70,
        borderRadius: 8,
        backgroundColor: AppColors.background.secondary,
    },
    title: {
        fontSize: 16,
        fontWeight: '500',
        color: AppColors.text.primary,
        marginBottom: 4,
    },
    price: {
        fontSize: 16,
        fontWeight: '600',
        color: AppColors.primary[600],
        marginBottom: 8,
    },
    details: {
        flex: 1,
        justifyContent: 'center',
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    quantityButton: {
        width: 28,
        height: 28,
        borderRadius: 4,
        backgroundColor: AppColors.background.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 2,
    },
    quantity: {
        fontSize: 14,
        fontWeight: "500",
        color: AppColors.text.primary,
        paddingHorizontal: 12,
    },
    removeButton: {
        marginLeft: 'auto',
        width: 28,
        height: 28,
        borderRadius: 4,
        backgroundColor: AppColors.background.secondary,
        alignItems: 'center',
        justifyContent: 'center',
    }
})