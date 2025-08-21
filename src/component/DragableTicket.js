import React, {Component} from 'react';
import {Text, StyleSheet, View, TouchableOpacity, Image} from 'react-native';

const DragableTicket = ({item}) => {
  return (
    <TouchableOpacity style={styles.itemContainer}>
      <Image source={item.image} style={styles.image} />
      <Text style={styles.title}>{item?.title}</Text>
      <Text style={styles.title}>{item?.SubText}</Text>
      <Text style={styles.title}>{item?.SubText2}</Text>
      <Text style={styles.title}>{item?.SubText3}</Text>
      <View style={styles.columnBottomArea}>
        <View style={styles.columnBottom}>
          <Image
            source={require('../assets/time.png')}
            style={styles.Icontime}
          />
          <Text style={[styles.textDate, {color: '#0171BD'}]}>AUG 27</Text>
        </View>
        <View style={styles.columnBottom}>
          <Image
            source={require('../assets/menu.png')}
            style={styles.Icontime}
          />
          <Image
            source={require('../assets/attach_file.png')}
            style={styles.Icontime}
          />
          <Text style={styles.textDate}>1</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
export default DragableTicket;
const styles = StyleSheet.create({
  itemContainer: {
    paddingTop: 0,
    padding: 10,
    paddingRight: 0,
    backgroundColor: '#fff',
    width: '90%',
    marginLeft: 'auto',
    marginRight: 'auto',
    borderRadius: 6,
    flexDirection: 'column',
    marginTop: 15,
    // alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: 10,
    // borderBottomLeftRadius: 10,
    marginRight: 'auto',
    marginLeft: 'auto',
  },
  title: {
    marginTop: 3,
    color: '#000',
    fontSize: 9,
    width: '95%',
    lineHeight: 16,
    fontWeight: 'bold',
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    // width: 300,
    // marginBottom: 10,?/
    justifyContent: 'space-between',
    padding: 10,
  },
  textDone: {
    color: '#fff',
    fontSize: 14,
  },
  textDate: {
    color: '#000',
    fontSize: 10,
  },
  columnBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  Icontime: {
    width: 20,
    height: 20,
  },
});
