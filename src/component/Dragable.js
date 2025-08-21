import {useState} from 'react';
import {View} from 'react-native';
import {PanGestureHandler} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

const Dragable = ({children}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const [isGestureActive, setGestureActive] = useState(false);
  const panGesture = useAnimatedGestureHandler({
    onStart: (_, ctx) => {
      ctx.startX = translateX.value;
      ctx.startY = translateY.value;
      runOnJS(setGestureActive)(true);
    },
    onActive: (evt, ctx) => {
      console.log(evt);
      translateX.value = ctx.startX + evt.translationX;
      translateY.value = ctx.startY + evt.translationY;
    },
    onFinish: () => {
      runOnJS(setGestureActive)(false);
    },
  });
  const zIndex = isGestureActive ? 1000 : 1;
  const scale = isGestureActive ? 1.05 : 1;

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {translateX: translateX.value},
        {translateY: translateY.value},
        {scale: scale},
      ],
      zIndex,
    };
  });
  return (
    <Animated.View style={animatedStyle}>
      <PanGestureHandler onGestureEvent={panGesture}>
        <Animated.View>{children}</Animated.View>
      </PanGestureHandler>
    </Animated.View>
  );
};
export default Dragable;
