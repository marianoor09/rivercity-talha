import React, {useState} from 'react';
import {View, Pressable, Image, Dimensions} from 'react-native';
import FastImage from 'react-native-fast-image';
import {FlatList} from 'react-native-gesture-handler';

const {width} = Dimensions.get('window');
const IMAGES_PER_PAGE = 9;

const PaginatedImageGrid = ({
  images,
  toggleImageCarousel,
  imageSetting,
  currentStyles,
}) => {
  const [currentPage, setCurrentPage] = useState(0);

  const chunkImages = () => {
    let chunks = [];
    for (let i = 0; i < images.length; i += IMAGES_PER_PAGE) {
      chunks.push(images.slice(i, i + IMAGES_PER_PAGE));
    }
    return chunks;
  };

  const imagePages = chunkImages();

  const onViewRef = React.useRef(({viewableItems}) => {
    if (viewableItems.length > 0) {
      setCurrentPage(viewableItems[0].index);
    }
  });

  const viewConfigRef = React.useRef({viewAreaCoveragePercentThreshold: 50});

  return (
    <View>
      <FlatList
        data={imagePages}
        horizontal
        pagingEnabled
        keyExtractor={(_, index) => index.toString()}
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewRef.current}
        viewabilityConfig={viewConfigRef.current}
        renderItem={({item: page, index: pageIndex}) => (
          <View
            style={{
              width,
              flexDirection: 'row',
              flexWrap: 'wrap',
            }}>
            {page.map((elem, localIndex) => {
              // Calculate the global index across all pages
              const globalIndex = pageIndex * IMAGES_PER_PAGE + localIndex;

              return (
                <View key={localIndex} style={{margin: 5}}>
                  <Pressable
                    onPress={() => toggleImageCarousel(elem, globalIndex)}>
                    <FastImage
                      source={{
                        uri: elem.s3_url,
                        priority: FastImage.priority.high,
                      }}
                      style={{height: 100, width: 100}}
                    />
                  </Pressable>
                  <Pressable
                    style={{
                      backgroundColor: '#fff',
                      position: 'absolute',
                      right: 0,
                      justifyContent: 'center',
                      alignItems: 'center',
                      width: 20,
                    }}
                    onPress={() => imageSetting(elem)}>
                    <Image
                      source={require('../assets/settingIcon.png')}
                      style={{height: 20, width: 20}}
                    />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      />

      {/* Pagination dots */}
      {imagePages.length > 1 && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            marginTop: 10,
          }}>
          {imagePages.map((_, index) => (
            <View
              key={index}
              style={{
                height: 8,
                width: 8,
                borderRadius: 4,
                marginHorizontal: 4,
                backgroundColor:
                  currentPage === index ? currentStyles.textColor : '#666',
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default PaginatedImageGrid;
