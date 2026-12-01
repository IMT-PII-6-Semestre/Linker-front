import { forwardRef, useEffect, useImperativeHandle, type ReactNode } from 'react';
import {
  Image,
  StyleSheet,
  useWindowDimensions,
  type AccessibilityActionEvent,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppRadius, AppShadows } from '@/app-shell/theme/tokens';
import { useAppTheme } from '@/app-shell/theme/ThemeProvider';
import { useReduceMotion } from '@/core/ui/useReduceMotion';

import type { SwipeDirection } from '../domain/feed';

export interface SwipeCardHandle {
  swipe: (direction: SwipeDirection) => void;
}

interface SwipeCardProps {
  children: ReactNode;
  isTop: boolean;
  onSwiped: (direction: SwipeDirection) => void;
  onOpenDetails: () => void;
  accessibilityLabel: string;
  testID?: string;
}

const FLY_DURATION = 260;
const VELOCITY_TO_FLY = 800;

export const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(
  function SwipeCard(
    { children, isTop, onSwiped, onOpenDetails, accessibilityLabel, testID },
    ref,
  ) {
    const colors = useAppTheme();
    const reduceMotion = useReduceMotion();
    const { width } = useWindowDimensions();

    const threshold = width * 0.28;
    const offscreen = width * 1.5;

    const tx = useSharedValue(0);
    const ty = useSharedValue(0);
    
    // O card de trás começa com scale 0 (completamente escondido/encolhido)
    const scale = useSharedValue(isTop ? 1 : 0);
    const flying = useSharedValue(false);

    // Quando vira o card do topo, ele cresce suavemente para 1
    useEffect(() => {
      scale.set(
        withTiming(isTop ? 1 : 0, {
          duration: reduceMotion ? 0 : 220,
        })
      );
    }, [isTop, reduceMotion, scale]);

    const fly = (direction: SwipeDirection) => {
      'worklet';

      if (flying.get()) return;

      flying.set(true);

      const target = direction === 'like' ? offscreen : -offscreen;

      tx.set(
        withTiming(
          target,
          { duration: reduceMotion ? 0 : FLY_DURATION },
          (finished) => {
            if (finished) scheduleOnRN(onSwiped, direction);
          },
        ),
      );
    };

    useImperativeHandle(ref, () => ({
      swipe: (direction) => fly(direction),
    }));

    const pan = Gesture.Pan()
      .enabled(isTop)
      .activeOffsetX([-12, 12])
      .onUpdate((e) => {
        if (flying.get()) return;

        tx.set(e.translationX);
        ty.set(e.translationY * 0.2);
      })
      .onEnd((e) => {
        if (
          e.translationX > threshold ||
          e.velocityX > VELOCITY_TO_FLY
        ) {
          fly('like');
        } else if (
          e.translationX < -threshold ||
          e.velocityX < -VELOCITY_TO_FLY
        ) {
          fly('pass');
        } else {
          tx.set(withSpring(0, { damping: 30, stiffness: 200 }));
          ty.set(withSpring(0, { damping: 30, stiffness: 200 }));
        }
      });

    const cardStyle = useAnimatedStyle(() => ({
      transform: [
        { translateX: tx.get() },
        { translateY: ty.get() },
        {
          rotate: `${interpolate(
            tx.get(),
            [-width, 0, width],
            [-15, 0, 15],
          )}deg`,
        },
        { scale: scale.get() },
      ],
    }));

    // Opacidade suave (fade) ao puxar para a direita, sem balançar
    const likeStampStyle = useAnimatedStyle(() => ({
      opacity: interpolate(tx.get(), [0, threshold * 0.5], [0, 1], Extrapolation.CLAMP),
    }));

    // Opacidade suave (fade) ao puxar para a esquerda, sem balançar
    const passStampStyle = useAnimatedStyle(() => ({
      opacity: interpolate(tx.get(), [-threshold * 0.5, 0], [1, 0], Extrapolation.CLAMP),
    }));

    const onAccessibilityAction = (
      event: AccessibilityActionEvent,
    ) => {
      switch (event.nativeEvent.actionName) {
        case 'like':
          fly('like');
          break;
        case 'pass':
          fly('pass');
          break;
        case 'activate':
          onOpenDetails();
          break;
      }
    };

    return (
      <GestureDetector gesture={pan}>
        <Animated.View
          testID={testID}
          pointerEvents={isTop ? 'auto' : 'none'}
          importantForAccessibility={isTop ? 'yes' : 'no-hide-descendants'}
          accessibilityElementsHidden={!isTop}
          accessible={isTop}
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint="Deslize para a direita para dar match ou para a esquerda para passar. Toque duas vezes para ver detalhes."
          accessibilityActions={[
            { name: 'like', label: 'Dar match' },
            { name: 'pass', label: 'Passar' },
            { name: 'activate', label: 'Ver detalhes' },
          ]}
          onAccessibilityAction={onAccessibilityAction}
          style={[
            styles.card,
            { backgroundColor: colors.surface },
            cardStyle,
          ]}
        >
          {children}

          {/* Mão (Like) - Na área externa esquerda, estática e com fade suave */}
          <Animated.View
            style={[
              styles.stamp,
              styles.likeStamp,
              likeStampStyle,
            ]}
          >
            <Image
              source={require('../../../../assets/link.png')}
              style={styles.stampImageLike}
              resizeMode="contain"
              accessibilityLabel="Aperto de mão: dar match"
            />
          </Animated.View>

          {/* X (Pass) - Na área externa direita, estática e com fade suave */}
          <Animated.View
            style={[
              styles.stamp,
              styles.passStamp,
              passStampStyle,
            ]}
          >
            <Image
              source={require('../../../../assets/no-alt-svgrepo-com.png')}
              style={styles.stampImagePass}
              resizeMode="contain"
              accessibilityLabel="X: passar"
            />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: AppRadius.matchCard,
    ...AppShadows.lg,
  },
  stamp: {
    position: 'absolute',
    top: '38%',
  },
  likeStamp: {
    left: -85,
  },
  passStamp: {
    right: -85,
  },
  stampImageLike: {
    width: 100,
    height: 100,
  },
  stampImagePass: {
    width: 125,
    height: 125,
  },
});