import { Alert, StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useState, useCallback } from 'react'
import { AppColors } from '@/constants/theme'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'expo-router'
import supabase from '@/lib/supabase'
import Button from '@/components/Button'
import TextInput from '@/components/TextInput'
import Wrapper from '@/components/Wrapper'

const DeliveryAddressScreen: React.FC = () => {
  const { user } = useAuthStore();
  const router = useRouter();
  const [address, setAddress] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  // Récupère la dernière commande de l'utilisateur connecté
  useEffect(() => {
    const fetchLastOrder = async () => {
      if (!user) return;
      setLoading(true);
      const { data, error } = await supabase
        .from("orders")
        .select('id')
        .eq("user_mail", user.email)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();
      setLoading(false);
      if (error) {
        Alert.alert("Erreur", "Impossible de récupérer votre commande");
      } else if (data) {
        setOrderId(data.id);
      }
    };
    fetchLastOrder();
  }, [user]);

  // Ajoute l'adresse à la dernière commande de l'utilisateur
  const handleAddAddress = useCallback(async () => {
    if (!user?.email) {
      Alert.alert("Erreur", "Utilisateur non connecté");
      return;
    }
    if (!address.trim()) {
      Alert.alert("Validation", "L'adresse ne peut pas être vide");
      return;
    }
    setLoading(true);
    const { error } = await supabase
      .from("orders")
      .update({ delivery_address: address })
      .eq("user_mail", user.email);
    setLoading(false);
    if (error) {
      Alert.alert("Erreur", "Impossible d'ajouter l'adresse");
    } else {
      Alert.alert("Succès", "Adresse ajoutée avec succès");
      router.back();
    }
  }, [user, address, router]);

  return (
    <Wrapper>
      <View style={styles.container}>
        <Text style={styles.containerTitle}>Ajouter une adresse de livraison</Text>
        <TextInput
          style={styles.input}
          placeholder='Entrez votre adresse'
          value={address}
          onChangeText={setAddress}
          multiline
          editable={!loading}
          accessibilityLabel="Champ adresse de livraison"
        />
        <Button
          onPress={handleAddAddress}
          title={loading ? 'Chargement...' : "Ajouter l'adresse"}
          fullWidth
          style={styles.button}
          disabled={loading}
          accessibilityLabel="Ajouter l'adresse de livraison"
        />
      </View>
    </Wrapper>
  );
};

export default DeliveryAddressScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: AppColors.background.primary,
    justifyContent: 'center',
  },
  containerTitle: {
    fontFamily: "Inter-Bold",
    fontSize: 22,
    marginBottom: 20,
    color: AppColors.text.primary,
    textAlign: 'center',
  },
  input: {
    minHeight: 100,
    borderColor: AppColors.gray[300],
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 20,
    padding: 12,
    textAlignVertical: 'top',
    backgroundColor: AppColors.background.secondary,
    fontSize: 16,
    color: AppColors.text.primary,
  },
  button: {
    marginTop: 16,
  },
});