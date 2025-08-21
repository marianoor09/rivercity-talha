import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableWithoutFeedback,
  Dimensions,
  StyleSheet,
  Alert,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import FastImage from 'react-native-fast-image';

const {width, height} = Dimensions.get('window');
const ITEM_WIDTH = width;
const ITEM_HEIGHT = height;

const CLOSE_ICON = require('../assets/cancel.png'); // fallback to built-in X if not found

const ImageCarousel = ({
  showImageCarousel,
  setShowImageCarousel,
  images = [],
  imageSelected,
  setImageSelected,
  currentStyles,
  dateOptions,
}) => {
  const sliderRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    if (showImageCarousel && imageSelected?.index >= 0) {
      setCurrentIndex(imageSelected.index);
    }
  }, [showImageCarousel, imageSelected?.index]);

  useEffect(() => {
    if (
      showImageCarousel &&
      sliderRef.current &&
      imageSelected?.index >= 0 &&
      images.length > 0
    ) {
      const targetIndex = Math.min(imageSelected.index, images.length - 1);

      const timer = setTimeout(() => {
        try {
          sliderRef.current?.scrollToIndex({
            index: targetIndex,
            animated: false,
            viewPosition: 0.5, // Center the item
          });
        } catch (error) {
          console.warn('ScrollToIndex failed:', error);
          sliderRef.current?.scrollToOffset({
            offset: targetIndex * ITEM_WIDTH,
            animated: false,
          });
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [showImageCarousel, imageSelected?.index, images.length]);

  const handleMomentumScrollEnd = useCallback(
    event => {
      const newIndex = Math.round(
        event.nativeEvent.contentOffset.x / ITEM_WIDTH,
      );
      const clampedIndex = Math.max(0, Math.min(newIndex, images.length - 1));

      if (clampedIndex !== currentIndex && images[clampedIndex]) {
        setCurrentIndex(clampedIndex);
        setImageSelected({...images[clampedIndex], index: clampedIndex});
      }
      setIsScrolling(false);
    },
    [currentIndex, images, setImageSelected],
  );

  const handleScrollBeginDrag = useCallback(() => {
    setIsScrolling(true);
  }, []);

  const handleScrollToIndexFailed = useCallback(
    info => {
      console.warn('ScrollToIndex failed:', info);
      const targetIndex = Math.min(info.index, images.length - 1);
      setTimeout(() => {
        sliderRef.current?.scrollToOffset({
          offset: targetIndex * ITEM_WIDTH,
          animated: false,
        });
      }, 50);
    },
    [images.length],
  );

  const renderImage = useCallback(({item, index}) => {
    if (!item?.s3_url) {
      return (
        <View style={[styles.image, styles.placeholderContainer]}>
          <Text style={styles.placeholderText}>Image not available</Text>
        </View>
      );
    }

    return (
      <FastImage
        source={{
          uri: item.s3_url,
          priority: FastImage.priority.high,
        }}
        style={styles.image}
        resizeMode="contain"
        onError={error => {
          console.warn('Image load error:', error);
        }}
      />
    );
  }, []);

  const keyExtractor = useCallback((item, index) => {
    return item?.id?.toString() || item?.s3_url || index.toString();
  }, []);

  if (!showImageCarousel || !images.length) return null;

  const selectedImage = images[currentIndex] || imageSelected;
  console.log("this is my selectedImage", selectedImage)
  const imageName = selectedImage?.attachment_name || selectedImage?.name || '';

  return (
    <View style={styles.eventRoot}>
      <TouchableWithoutFeedback onPress={() => setShowImageCarousel(false)}>
        <View style={styles.background} />
      </TouchableWithoutFeedback>

      <View style={styles.carouselContainer}>
        {/* Top bar with image name and close icon */}
        <View style={styles.topBar}>
          <Text
            style={[
              styles.imageName,
              { color: '#fff' },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {imageName}
          </Text>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setShowImageCarousel(false)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Image
              source={CLOSE_ICON}
              style={styles.closeIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
        <FlatList
          ref={sliderRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={keyExtractor}
          renderItem={renderImage}
          snapToInterval={ITEM_WIDTH}
          snapToAlignment="center"
          decelerationRate="fast"
          bounces={false}
          getItemLayout={(data, index) => ({
            length: ITEM_WIDTH,
            offset: ITEM_WIDTH * index,
            index,
          })}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          onScrollBeginDrag={handleScrollBeginDrag}
          onScrollToIndexFailed={handleScrollToIndexFailed}
          initialScrollIndex={
            imageSelected?.index >= 0
              ? Math.min(imageSelected.index, images.length - 1)
              : 0
          }
          maxToRenderPerBatch={3}
          windowSize={5}
          removeClippedSubviews={true}
          style={{ width: width, height: height }}
          contentContainerStyle={{ alignItems: 'center' }}
        />
         {/* {selectedImage?.created_at && (() => {
          const dateObj = new Date(selectedImage.created_at);
          if (!isNaN(dateObj.getTime())) {
            return (
              <Text
                style={[
                  styles.timestamp,
                  {color: currentStyles?.textColor || '#fff'},
                ]}>
                {new Intl.DateTimeFormat('en-US', dateOptions).format(dateObj)}
              </Text>
            );
          }
          return null;
        })()} */}
        
        {/* Timestamp */}
        <View style={[styles.counterContainer,{bottom:80}]}>
          <Text
            style={[
              styles.counter,
              {color: '#fff'},
            ]}>
            {selectedImage?.created_at}
          </Text>
        </View>
        {/* Image counter */}
        <View style={styles.counterContainer}>
          <Text
            style={[
              styles.counter,
              {color: '#fff'},
            ]}>
            {currentIndex + 1} of {images.length}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ImageCarousel;

const styles = StyleSheet.create({
  eventRoot: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,1)', // fully opaque for fullscreen effect
    zIndex: 1000,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,1)', // fully opaque
  },
  carouselContainer: {
    flex: 1,
    width: width,
    height: height,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderRadius: 0,
    marginHorizontal: 0,
    padding: 0,
    maxHeight: undefined,
  },
  image: {
    width: width,
    height: height,
    borderRadius: 0,
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    width: width,
    height: height,
  },
  placeholderText: {
    color: '#666',
    fontSize: 16,
  },
  counterContainer: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
  },
  counter: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
  timestamp: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    fontSize: 15,
    textAlign: 'center',
    color: '#fff',
  },
  topBar: {
    position: 'absolute',
    top:30,
    left: 0,
    right: 0,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
  },
  imageName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginRight: 40, // space for close icon
  },
  closeBtn: {
    position: 'absolute',
    right: 20,
    top: Platform.OS === 'ios' ? 40 : 20,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  closeIcon: {
    width: 24,
    height: 24,
    tintColor: '#fff',
  },
});
