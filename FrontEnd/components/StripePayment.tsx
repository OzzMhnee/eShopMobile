import React, { useCallback, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import { useRouter } from 'expo-router';
import supabase from '@/lib/supabase';
import * as Linking from 'expo-linking';
import Button from './Button';

type Props = {
  paymentIntent: string;
  ephemeralKey: string;
  customer: string;
  orderId: string;
  userEmail: string;
  onSuccess: () => void;
};

/**
 * Composant StripePayment :  paiement Stripe et affichage du bouton de paiement.
 * - Initialisation du PaymentSheet Stripe
 * - Présentation du PaymentSheet à l'utilisateur
 * - Mise à jour du statut de la commande dans Supabase
 * - Afficher un loader pendant le paiement
 */
const StripePayment: React.FC<Props> = ({
  paymentIntent, ephemeralKey, customer, orderId, userEmail, onSuccess
}) => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Génère l'URL de retour après paiement (deep link)
  const returnUrl = Linking.createURL('/(tabs)/orders');

  // Initialise le PaymentSheet Stripe
  const initializePaymentSheet = useCallback(async () => {
    const { error } = await initPaymentSheet({
      paymentIntentClientSecret: paymentIntent,
      customerId: customer,
      customerEphemeralKeySecret: ephemeralKey,
      merchantDisplayName: "Shop&Go Store",
      returnURL: returnUrl,
    });
    if (error) {
      throw new Error(`Erreur lors de l'initialisation du paiement: ${error.message}`);
    }
  }, [initPaymentSheet, paymentIntent, customer, ephemeralKey, returnUrl]);

  // Met à jour le statut de paiement dans Supabase
  const updatePaymentStatus = useCallback(async (status: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ payment_status: status })
      .eq('id', orderId)
      .select();
    if (error) {
      console.error("Erreur lors de la mise à jour du statut de paiement:", error);
      throw new Error("Impossible de mettre à jour le statut de paiement.");
    }
  }, [orderId]);

  // Handler principal pour lancer le paiement
  const handlePayment = useCallback(async () => {
    setLoading(true);
    try {
      await initializePaymentSheet();
      const { error } = await presentPaymentSheet();
      if (error) {
        await updatePaymentStatus('failed');
        throw new Error(`Paiement échoué: ${error.message}`);
      }
      await updatePaymentStatus('succeeded');
      Alert.alert("Paiement réussi!", "Merci pour votre commande", [
        {
          text: "OK",
          onPress: () => {
            onSuccess?.();
            router.push("/(tabs)/orders");
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert("Erreur de paiement", error.message);
      console.log('Paiement échoué : ', error);
    } finally {
      setLoading(false);
    }
  }, [initializePaymentSheet, presentPaymentSheet, updatePaymentStatus, onSuccess, router]);

  // Affichage du bouton de paiement ou du loader
  return (
    <View style={styles.container}>
      <Button
        title={loading ? "Paiement en cours..." : "Confirmer votre paiement"}
        onPress={handlePayment}
        fullWidth
        loading={loading}
        disabled={loading}
        accessibilityLabel="Confirmer votre paiement"
        accessibilityRole="button"
        style={styles.button}
      />
    </View>
  );
};

export default StripePayment;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    marginTop: 8,
  },
});