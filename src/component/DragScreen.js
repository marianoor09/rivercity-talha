import React, {Component} from 'react';
import {Text, StyleSheet, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import DragableTicket from './DragableTicket';
import Animated, {useSharedValue, runOnJS} from 'react-native-reanimated';
import {height, width} from '../../utils';

const DragScreen = ({item, enabled, setDragEnable}) => {
  const dragX = useSharedValue(item.initialX - width * 0.2 || 0);
  const dragY = useSharedValue(item.initialY - height * 0.1 || 0);
  const pan = Gesture.Pan()
    .onChange(event => {
      dragX.value = event.absoluteX;
      dragY.value = event.absoluteY;
    })
    .onFinalize(() => {
      runOnJS(setDragEnable)(false);
    });
  return (
    <GestureDetector gesture={pan}>
      <View
        style={{
          ...StyleSheet.absoluteFill,
          backgroundColor: 'rgba(100,100,100,0.6)',
        }}>
        <Animated.View
          style={{
            top: dragY,
            left: dragX,
            position: 'absolute',
            transform: [{rotateZ: '3deg'}],
          }}>
          <DragableTicket item={item} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
};
export default DragScreen;
const styles = StyleSheet.create({});
