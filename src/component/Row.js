import {Image, Platform, StyleSheet, Switch, Text, View} from 'react-native';
import FastImage from 'react-native-fast-image';
import React, {useEffect, useState} from 'react';
import {useDispatch} from 'react-redux';
import {toggleVetted} from '../redux/main/mainThunk';
import Toast from 'react-native-toast-message';

function renderRow({item, handleBouncie, getBoardDetails}) {
  // const [vetted, setVetted] = useState(item.vetted);
  if (item.id === -2) return;

  let style = [styles.item];
  const dispatch = useDispatch();
  const vettedTogle = async () => {
    try {
      const res = await dispatch(toggleVetted({ticket_id: item.id})).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res.message,
      });
      getBoardDetails();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'toggle failed',
      });
    }
  };
  return (
    <View style={style} key={item.id}>
      <View style={styles.itemContainer}>
        <FastImage
          source={
            item?.image
              ? {
                  uri: item?.image,
                  priority: FastImage.priority.high,
                }
              : require('../assets/boardbox.png')
          }
          style={styles.image}
        />
        <View style={{padding: 10}}>
          <Text style={[styles.title, {fontSize: 14}]}>{item.ticket_no}</Text>
          {item.address && (
            <Text style={styles.title} numberOfLines={1}>
              {item.address}
            </Text>
          )}
          {item.city && (
            <Text style={styles.title} numberOfLines={1}>
              {item.city}
            </Text>
          )}
          {item.comments && (
            <Text style={styles.title} numberOfLines={1}>
              {item.comments}
            </Text>
          )}
          {item.contracter && (
            <Text style={styles.title} numberOfLines={1}>
              {item.contracter}
            </Text>
          )}
          {item.bouncie_car_name && (
            <Text style={styles.title} numberOfLines={1}>
              Car Name: {item.bouncie_car_name}
            </Text>
          )}

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 5,
              marginVertical: 2,
            }}>
            {item?.labels?.map((elem, index) => (
              <View
                key={index}
                style={{
                  backgroundColor: elem.hex_color,
                  padding: 3,
                  borderRadius: 5,
                }}>
                <Text style={{color: '#fff', fontSize: 10}}>{elem.name}</Text>
              </View>
            ))}
            {item?.bouncie_car_imei && (
              <Text style={[styles.title, {fontSize: 10}]}>
                Track location:{' '}
                <Text
                  style={{
                    textDecorationLine: 'underline',
                    fontSize: 12,
                  }}
                  onPress={() => handleBouncie(item)}>
                  Touch here
                </Text>
              </Text>
            )}
          </View>

          <View style={styles.columnBottomArea}>
            {item.created_at && (
              <View style={styles.columnBottom}>
                <Image
                  source={require('../assets/time.png')}
                  style={styles.Icontime}
                />

                <Text style={[styles.textDate, {color: '#0171BD'}]}>
                  {item.created_at}
                </Text>
              </View>
            )}
            <View style={styles.columnBottom}>
              <Image
                source={require('../assets/menu.png')}
                style={styles.Icontime}
              />
              <Image
                source={require('../assets/attach_file.png')}
                style={styles.Icontime}
              />
              <Text style={styles.textDate}>{item?.attachments?.length}</Text>
            </View>
          </View>
          <View style={styles.vettedContainer}>
            <Text style={{fontSize: 10}}>Vetted:</Text>
            <Switch
              trackColor={{false: '#767577', true: '#34C759'}}
              ios_backgroundColor="#3e3e3e"
              onValueChange={async val => {
                // setVetted(val ? 1 : 0);
                await vettedTogle();
              }}
              style={{
                flexShrink: 1,
                transform: [{scale: 0.6}],
                right: 5,
                // width: 40,
              }}
              shouldRasterizeIOS={true}
              value={item.vetted === 1 ? true : false}
            />
          </View>
        </View>
      </View>
    </View>
  );
}
export default React.memo(renderRow);
const styles = StyleSheet.create({
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: 'white',
    borderRadius: 5,
  },
  image: {
    width: '100%',
    alignSelf: 'center',
    height: 80,
    borderRadius: 10,
  },
  itemContainer: {
    paddingTop: 0,
    borderWidth: 1,
    borderColor: '#000',
    // padding: 10,
    backgroundColor: '#fff',
    width: '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    borderRadius: 6,
    flexDirection: 'column',
    marginTop: 10,
    // alignItems: 'center',
  },
  title: {
    color: '#000',
    fontSize: 9,
    width: '95%',
    lineHeight: 16,
    fontWeight: 'bold',
  },
  columnBottomArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginTop: 1,
  },
  columnBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  Icontime: {
    width: 15,
    height: 15,
  },
  textDate: {
    color: '#000',
    fontSize: 9,
  },
  vettedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    position: 'absolute',
    right: 0,
    top: 1,
  },
});
