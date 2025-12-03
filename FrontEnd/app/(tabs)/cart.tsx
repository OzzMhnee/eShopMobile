import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
// Import de React et hook useState pour la gestion d'état local
import React, { useState } from 'react'
// Import de la navigation Expo Router : Link pour lien, useRouter pour navigation programmée
import { Link, useRouter } from 'expo-router'
// Import du store du panier pour gérer articles et fonctions associées
import { useCartStore } from '@/store/cartStore';
// Import du store d'authentification pour obtenir l'utilisateur connecté
import { useAuthStore } from '@/store/authStore';
// Layout principal englobant le contenu de l'écran
import EmptyState from '@/components/EmptyState';
import { AppColors } from '@/constants/theme';
// Composant pour afficher un message lorsque le panier est vide
import Button from '@/components/Button';
// Composant pour afficher des notifications toast
import Toast from 'react-native-toast-message';
// Instance Supabase pour l'accès base de données backend
import supabase from '@/lib/supabase';
import MainLayout from '@/components/MainLayout';
import CartItem from '@/components/CartItem';
import { Title } from '@/components/CustomText'; // selon ce que tu veux utiliser
import axios from 'axios';
import { AntDesign } from '@expo/vector-icons';



const CartScreen = () => {
  const { user } = useAuthStore();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = getTotalPrice();
  const shippingCost = subtotal > 100 ? 0 : 10; // Livraison gratuite au-delà de 100€
  const total = subtotal + shippingCost;

  // Gestion de la commande et du paiement Stripe
  const handlePlaceOrder = async () => {
    if (!user) {
      Toast.show({
        type: 'error',
        text1: 'Vous devez être connecté pour passer une commande.',
        text2: 'Veuillez vous connecter ou créer un compte.',
        position: 'bottom',
        visibilityTime: 2000,
      });
      return;
    }
    if (items.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'Votre panier est vide.',
        position: 'bottom',
        visibilityTime: 2000,
      });
      return;
    }
    try {
      setIsProcessing(true);
      // Création de la commande dans Supabase
      const orderData = {
        user_mail: user.email,
        total_price: total,
        items: items.map(item => ({
          product_id: item.product.id,
          title: item.product.title,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.image,
        })),
        payment_status: 'pending',
      };
      const { data, error } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();
      if (error) {
        throw new Error('Echec de sauvegarde de la commande. Veuillez réessayer.');
      }

      // Appel au backend pour créer le PaymentIntent Stripe
      const response = await axios.post(
        // 'https://your-backend-url/create-payment-intent',
        'https://192.168.1.254/create-payment-intent',
        {
          userEmail: user.email,
          orderId: data.id,
          amount: total,
        },
        { headers: { 'Content-Type': 'application/json' } }
      );

      const { paymentIntent, ephemeralKey, customer } = response.data;
      if (!paymentIntent || !ephemeralKey || !customer) {
        throw new Error('Données de paiement incomplètes reçues du serveur.');
      }

      Toast.show({
        type: 'success',
        text1: 'Commande créée avec succès !',
        text2: 'Vous allez être redirigé vers le paiement.',
        position: 'bottom',
        visibilityTime: 2000,
      });

      // Redirection vers la page de paiement Stripe
      router.push({
        pathname: '/(tabs)/payment',
        params: {
          paymentIntent,
          ephemeralKey,
          customer,
          orderId: data.id,
          userEmail: user.email,
          total,
        },
      });

      // Vider le panier après redirection
      clearCart();
    } catch (error: any) {
      console.log('Erreur lors de la création de la commande : ', error);
      Toast.show({
        type: 'error',
        text1: 'Erreur lors de la création de la commande.',
        text2: error.message || 'Veuillez réessayer.',
        position: 'bottom',
        visibilityTime: 2000,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <MainLayout>
      {items.length > 0 ? (
        <View style={styles.container}>
          {/* Header panier avec titre et bouton vider panier */}
          <View style={styles.headerView}>
            <View style={styles.header}>
              <Title>Mon panier</Title>
              <Text style={styles.itemCount}>{items.length} produit{items.length > 1 ? "s" : ""}</Text>
            </View>
            <View style={styles.clearContainer}>
              <TouchableOpacity
                onPress={clearCart}
                style={styles.clearButton}
                accessibilityRole="button"
                accessibilityLabel="Vider le panier">
                <AntDesign name="delete" size={14} color={AppColors.error} style={{ marginRight: 6 }} />
                <Text style={styles.resetText}>Vider le panier</Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* Liste des articles du panier avec FlatList */}
          <FlatList
            data={items}
            keyExtractor={(item) => item.product.id.toString()}
            renderItem={({ item }) => (
              <CartItem product={item.product} quantity={item.quantity} />
            )}
            contentContainerStyle={styles.cartItemsContainer}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={<View style={{ height: 120 }} />}
          />
          {/* Section résumé prix : sous-total, frais de port, total */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Sous-total</Text>
              <Text style={styles.summaryValue}>€{subtotal.toFixed(2)}</Text>
            </View>
            {shippingCost > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Frais de port</Text>
                <Text style={styles.summaryValue}>€{shippingCost.toFixed(2)}</Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>€{total.toFixed(2)}</Text>
            </View>
            <Button
              title={isProcessing ? "Traitement..." : "Passer commande"}
              fullWidth
              style={styles.checkoutButton}
              disabled={!user || isProcessing}
              loading={isProcessing}
              onPress={handlePlaceOrder}
            />
            {!user && (
              <View style={styles.alertView}>
                <Text style={styles.alertText}>
                  Connectez-vous pour passer commande
                </Text>
                <Link href={"/(tabs)/login"}>
                  <Text style={styles.loginText}>Connexion</Text>
                </Link>
              </View>
            )}
          </View>
        </View>
      ) : (
        <EmptyState
          type="cart"
          message="Votre panier est vide"
          actionLabel="Commencez vos achats"
          onAction={() => router.push("/(tabs)/shop")}
        />
      )}
    </MainLayout>
  );
};

export default CartScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background.secondary,
    paddingBottom: 120,
  },
  clearContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: AppColors.background.secondary,
    borderWidth: 1,
    borderColor: AppColors.error,
    alignSelf: 'center',
    marginTop: 4,
  },
  resetText: {
    color: AppColors.error,
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 2,
  },
  headerView: {
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray[200],
    flexDirection: 'row',
    justifyContent: "space-between",
    alignItems: 'center',
    backgroundColor: AppColors.background.primary,
    marginBottom: 8,
  },
  header: {
    paddingBottom: 8,
  },
  itemCount: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: AppColors.text.secondary,
    marginTop: 4,
  },
  cartItemsContainer: {
    backgroundColor: AppColors.background.primary,
    paddingVertical: 16,
    paddingBottom: 120,
  },
  summaryContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: "100%",
    backgroundColor: AppColors.background.primary,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray[200],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: AppColors.text.secondary
  },
  summaryValue: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    color: AppColors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.gray[200],
    marginVertical: 12,
  },
  totalLabel: {
    fontFamily: "Inter-SemiBold",
    fontSize: 16,
    color: AppColors.text.primary,
  },
  totalValue: {
    fontFamily: 'Inter-Bold',
    fontSize: 20,
    color: AppColors.primary[600],
  },
  checkoutButton: {
    marginTop: 16,
  },
  alertView: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  alertText: {
    fontWeight: "500",
    textAlign: 'center',
    color: AppColors.error,
    marginRight: 3,
  },
  loginText: {
    fontWeight: "700",
    color: AppColors.primary[500]
  }
})