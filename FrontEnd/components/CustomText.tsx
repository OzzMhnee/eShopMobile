import { StyleSheet, Text, TextProps } from 'react-native'
import React from 'react'

/**
 * Composant CustomText générique pour du texte stylé.
 */
const CustomText: React.FC<TextProps> = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.text, style]} {...props}>
      {children}
    </Text>
  );
};

/**
 * Composant Title pour les titres de section/pages.
 */
export const Title: React.FC<TextProps> = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.title, style]} {...props}>
      {children}
    </Text>
  );
};

export default CustomText;

const styles = StyleSheet.create({
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    color: '#222',
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 22,
    color: '#222',
    marginBottom: 4,
  },
});