import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Animated, Easing, Vibration } from 'react-native';
import Torch from 'react-native-torch';
import Shake from '@react-native-community/shake';

// Strings para internacionalização
const strings = {
  pt: {
    on: 'Lanterna ACESA',
    off: 'Toque ou chacoalhe para acender',
    offBtn: 'Desligar',
    offBtnA11y: 'Desligar lanterna'
  },
  en: {
    on: 'Flashlight ON',
    off: 'Tap or shake to turn on',
    offBtn: 'Turn Off',
    offBtnA11y: 'Turn off flashlight'
  }
};

// Detecta idioma do sistema
const getLang = () => {
  try {
    const locale = (Intl.DateTimeFormat().resolvedOptions().locale || 'en').toLowerCase();
    if (locale.startsWith('pt')) return 'pt';
  } catch (e) { /* fallback */ }
  return 'en';
};
const lang = getLang();

// Ícone visual de lâmpada (Unicode, universal)
const SvgLamp = ({ on }) => {
  return (
    <Text style={{ fontSize: 70, marginBottom: 32 }}>
      {on ? '💡' : '💤'}
    </Text>
  );
};

export default function App() {
  const [isTorchOn, setIsTorchOn] = useState(false);

  // Animação de opacidade do ícone
  const animOpacity = useRef(new Animated.Value(0.6)).current;

  // Alterna a lanterna ao tocar na tela, com vibração
  const handleToggleTorch = () => {
    setIsTorchOn(prev => {
      Vibration.vibrate(60);
      return !prev;
    });
  };

  // Ativa/desativa a lanterna física + animação
  useEffect(() => {
    Torch.switchState(isTorchOn);
    Animated.timing(animOpacity, {
      toValue: isTorchOn ? 1 : 0.6,
      duration: 300,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, [isTorchOn, animOpacity]);

  // Detecta shake e liga a lanterna, com vibração
  useEffect(() => {
    const subscription = Shake.addListener(() => {
      setIsTorchOn(true);
      Vibration.vibrate(80);
    });
    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.touchArea}
        onPress={handleToggleTorch}
        activeOpacity={0.7}
        accessibilityLabel={isTorchOn ? strings[lang].offBtnA11y : strings[lang].off}
        accessibilityRole="button"
      >
        <Animated.View style={[styles.iconAnim, { opacity: animOpacity }]}> 
          <SvgLamp on={isTorchOn} />
        </Animated.View>
        <View style={[styles.torchIndicator, isTorchOn && styles.torchOn]}>
          <Text style={styles.text}>
            {isTorchOn ? strings[lang].on : strings[lang].off}
          </Text>
        </View>
        {isTorchOn && (
          <Animated.View style={{ opacity: animOpacity, marginTop: 24 }}>
            <TouchableOpacity
              accessibilityLabel={strings[lang].offBtnA11y}
              style={styles.offButton}
              onPress={() => setIsTorchOn(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.offButtonText}>{strings[lang].offBtn}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconAnim: {
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  torchIndicator: {
    backgroundColor: '#1f2937',
    padding: 32,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#4b5563',
    alignItems: 'center',
  },
  torchOn: {
    backgroundColor: '#fde047',
    borderColor: '#fbbf24',
  },
  text: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  offButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 2,
  },
  offButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});