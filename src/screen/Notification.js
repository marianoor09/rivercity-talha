import React from 'react'
import { Text, View, StyleSheet, Image } from 'react-native'
import { useSelector } from 'react-redux';

function Notification() {
  const { darkMode } = useSelector((state => state.auth))
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;
  return (
    <View style={[styles.container, { backgroundColor: currentStyles.backgroundColor }]}>
      <Image
        source={require('../assets/Nonotification.png')}
        style={styles.image}
      />
      <Text style={[styles.title, { color: currentStyles.textColor }]}>No notification</Text>
    </View>
  )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181D33',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    marginTop: 15,
    width: 80,
    height: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
    color: '#FFF'
  },
})
export default Notification