import { StyleSheet, Text, View, KeyboardAvoidingView, ScrollView, Platform, TouchableOpacity } from 'react-native'
import React, { useState, useCallback, useEffect } from 'react'
import { AppColors } from '@/constants/theme'
import Wrapper from '@/components/Wrapper'
import { Foundation } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useAuthStore } from '@/store/authStore'
import TextInput from '@/components/TextInput'
import Button from '@/components/Button'

const LoginScreen = () => {
  // Utiliser un objet pour centraliser les champs du formulaire
  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  // Utiliser un objet pour centraliser les erreurs
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });
  // Afficher/masquer le mot de passe
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const { login, isLoading, error, user } = useAuthStore();

  useEffect(() => {
    if (user) {
      router.push("/(tabs)/profile");
    }
  }, [user, router]);

  // Validation du formulaire (UX réaliste : ne donne pas de détails sur le mot de passe)
  const validateForm = useCallback(() => {
    let isValid = true;
    const newErrors = { email: '', password: '' };

    // Validation email
    if (!form.email.trim()) {
      newErrors.email = 'Email obligatoire';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = 'Adresse email invalide';
      isValid = false;
    }

    // Validation mot de passe (juste présence, pas de détails)
    if (!form.password) {
      newErrors.password = 'Mot de passe obligatoire';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  }, [form]);

  // Gestion du changement de champ
  const handleChange = useCallback((key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  }, []);

  // Gestion de la soumission du formulaire
  const handleLogin = useCallback(async () => {
    if (validateForm()) {
      await login(form.email, form.password);
    }
  }, [form, login, validateForm]);

  return (
    <Wrapper>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView style={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          {/* En-tête avec logo et textes */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Foundation
                name="shopping-cart"
                size={40}
                color={AppColors.primary[500]}
              />
            </View>
            <Text style={styles.title}>ShopNgo</Text>
            <Text style={styles.subtitle}>Connectez-vous à votre compte</Text>
          </View>
          {/* Formulaire de connexion */}
          <View style={styles.form}>
            {/* Affichage d'une erreur générale venant du store d'authentification */}
            {error && <Text style={styles.errorText}>{error}</Text>}
            {/* Champ email avec gestion de l'erreur */}
            <TextInput 
              label="Email" 
              value={form.email} 
              onChangeText={v => handleChange('email', v)}
              placeholder='Entrez votre Email'
              keyboardType='email-address' 
              autoCapitalize='none'
              autoCorrect={false}
              error={errors.email}
              accessibilityLabel="Champ email"
            />
            {/* Champ mot de passe avec gestion de l'erreur et affichage/masquage */}
            <TextInput 
              label="Mot de passe" 
              value={form.password} 
              onChangeText={v => handleChange('password', v)}
              placeholder='Entrez votre mot de passe'
              error={errors.password}
              secureTextEntry={!showPassword}
              accessibilityLabel="Champ mot de passe"
              rightIcon={
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  accessibilityLabel={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  accessibilityRole="button"
                >
                  <Text style={{ color: AppColors.primary[500], fontSize: 14 }}>
                    {showPassword ? "🙈" : "👁️"}
                  </Text>
                </TouchableOpacity>
              }
            />
            {/* Bouton de connexion avec indicateur de chargement */}
            <Button
              onPress={handleLogin}
              title="Connexion"
              fullWidth
              loading={isLoading}
              style={styles.button}
              accessibilityLabel="Se connecter"
              accessibilityRole="button"
              disabled={
                isLoading ||
                !form.email ||
                !form.password ||
                !!errors.email ||
                !!errors.password
              }
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Wrapper>
  )
}

export default LoginScreen


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background.primary,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: AppColors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 28,
    color: AppColors.text.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: AppColors.text.secondary,
  },
  form: {
    width: "100%",
  },
  button: {
    marginTop: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  footerText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: AppColors.text.secondary,
  },
  link: {
    fontFamily: "Inter-SemiBold",
    fontSize: 14,
    color: AppColors.primary[500],
    marginLeft: 4,
  },
  errorText: {
    color: AppColors.error,
    fontFamily: "Inter-Regular",
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center'
  },
})