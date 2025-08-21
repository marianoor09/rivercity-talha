import React, {useEffect, useState} from 'react';
import {
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  Platform,
  Linking,
  Image,
  Pressable,
  ScrollView,
} from 'react-native';
import {width} from '../../utils';
import {useDispatch, useSelector} from 'react-redux';
import {darkModeStyles, lightModeStyles} from '../../utils';
import {fetchInvoiceData, sendInvoiceEmail} from '../redux/main/mainThunk';
import Toast from 'react-native-toast-message';
const ViewInvoice = ({setShowInvoice, id, onDuplicateInvoice}) => {
  const {darkMode} = useSelector(state => state.auth);
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;
  const {textColor, backgroundColor} = currentStyles;
  const [data, setData] = useState([]);
  const [dropdownPosition, setDropdownPosition] = useState('below');
  const [invoiceOptionsActive, SetInvoiceOptionsActive] = useState('');

  const invoiceOptions = [
    {
      name: 'View',
    },
    {
      name: 'Remind Email',
    },
    {name: 'Duplicate Invoice'},
  ];
  const dispatch = useDispatch();
  const getInvoiceData = async () => {
    try {
      const res = await dispatch(fetchInvoiceData(id)).unwrap();
      setData(res.data);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getInvoiceData();
  }, []);
  const handleOptions = async (elem, item) => {
    console.log(elem, item);
    switch (elem.name) {
      case 'View':
        Linking.openURL(`${item.invoice_url}`);
        break;
      case 'Remind Email':
        try {
          const res = await dispatch(sendInvoiceEmail(item.id)).unwrap();
          // setData(res.data);
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Email send successfully',
          });
          SetInvoiceOptionsActive('');
          console.log(res);
        } catch (err) {
          console.log(err);
        }
        break;
      case 'Duplicate Invoice':
        if (onDuplicateInvoice) {
          onDuplicateInvoice(item);
        }
        break;
    }
  };
  return (
    <View style={styles.modalContainer}>
      <TouchableWithoutFeedback onPress={() => setShowInvoice(false)}>
        <View style={styles.background} />
      </TouchableWithoutFeedback>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={[styles.modalContent, {backgroundColor: backgroundColor}]}>
        <Text style={[styles.headerText, {color: textColor}]}>
          View Invoice
        </Text>

        {/* Invoice Table Header */}
        <View style={[styles.tableHeader, {borderColor: textColor}]}>
          <Text style={[styles.columnHeader, {flex: 1, color: textColor}]}>
            Invoice Number
          </Text>
          <Text
            style={[
              styles.columnHeader,
              {
                flex: 1,
                color: textColor,
                textAlign: 'center',
              },
            ]}>
            Name
          </Text>

          <Text
            style={[
              styles.columnHeader,
              {
                flex: 1,
                color: textColor,
                textAlign: 'center',
              },
            ]}>
            Amount
          </Text>
          <Text
            style={[
              styles.columnHeader,
              {
                flex: 1,
                color: textColor,
                textAlign: 'center',
              },
            ]}>
            Payment Method
          </Text>
          <Text
            style={[
              styles.columnHeader,
              {
                flex: 1,
                color: textColor,
                textAlign: 'right',
              },
            ]}>
            Action
          </Text>
        </View>

        {/* Product List */}
        {data.length === 0 ? (
          <Text style={[styles.noProductsText, {color: textColor}]}>
            No invoice
          </Text>
        ) : (
          <Pressable onPress={() => SetInvoiceOptionsActive('')}>
            <FlatList
              data={data}
              showsVerticalScrollIndicator={false}
              keyExtractor={item => item.id}
              renderItem={({item, index}) => (
                <View
                  style={styles.productRow}
                  onPress={() => SetInvoiceOptionsActive('')}>
                  <Text style={{flex: 1, color: textColor}}>
                    {item.invoice_number}
                  </Text>
                  <Text
                    style={{color: textColor, flex: 1, textAlign: 'center'}}>
                    {item.name}
                  </Text>
                  <Text
                    style={{color: textColor, flex: 1, textAlign: 'center'}}>
                    {item.amount}
                  </Text>
                  <Text
                    style={[
                      {
                        flex: 1,
                        color: textColor,
                        textAlign: 'center',
                      },
                    ]}>
                    {item.payment_method}
                  </Text>
                  <View style={styles.trashCan}>
                    <TouchableOpacity
                      style={[styles.submitBtn]}
                      onPress={() => {
                        if (invoiceOptionsActive) {
                          SetInvoiceOptionsActive('');
                        } else {
                          const isNearBottom = index >= data.length - 2;
                          setDropdownPosition(isNearBottom ? 'above' : 'below');
                          SetInvoiceOptionsActive(item.id);
                        }
                      }}>
                      <Image
                        source={require('../assets/settingIcon.png')}
                        style={{
                          width: 20,
                          height: 20,
                          tintColor: darkMode ? '#fff' : '#000',
                        }}
                      />
                    </TouchableOpacity>
                  </View>
                  {invoiceOptionsActive === item.id && (
                    <View
                      style={[
                        styles.optionsDropdown,
                        dropdownPosition === 'above' &&
                          styles.optionsDropdownAbove,
                        {
                          backgroundColor: currentStyles.textColor,
                          borderColor: currentStyles.backgroundColor,
                        },
                      ]}>
                      {invoiceOptions.map((elem, index) => (
                        <Text
                          key={index}
                          style={[
                            styles.optionItems,
                            {
                              color: currentStyles.backgroundColor,
                            },
                          ]}
                          onPress={() => handleOptions(elem, item)}>
                          {elem.name}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              )}
            />
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
};

export default React.memo(ViewInvoice);

const styles = StyleSheet.create({
  modalContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    width: width * 0.9,
    borderRadius: 10,
    maxHeight: '80%',
    padding: 10,
  },
  headerText: {
    fontWeight: '600',
    fontSize: 20,
    textAlign: 'center',
    marginVertical: 10,
  },
  companyName: {fontWeight: '600', fontSize: 16},
  toggleContainer: {marginVertical: 10},
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  toggleLabel: {fontSize: 14, fontWeight: 'bold'},
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    alignItems: 'center',
    paddingVertical: 5,
  },
  columnHeader: {fontWeight: 'bold'},
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',

    paddingVertical: Platform.OS === 'ios' ? 5 : 10,
  },
  input: {width: '65%', borderBottomWidth: 1},
  trashCan: {
    flex: 1,
    alignItems: 'flex-end',
  },
  modalInputs: {
    borderBottomWidth: 1,
    paddingHorizontal: 5,
    height: 40,
  },
  totalRow: {flexDirection: 'row', justifyContent: 'space-between'},
  totalBorder: {borderTopWidth: 1, marginTop: 5},
  noProductsText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
  bottomSectionBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginVertical: 10,
  },
  imageSettingIcon: {
    backgroundColor: '#fff',
    position: 'absolute',
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    width: 20,
  },
  submitBtn: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  submitText: {
    fontSize: 12,
    textAlign: 'center',
  },
  optionsDropdown: {
    position: 'absolute',
    right: 0,
    gap: 5,
    padding: 10,
    zIndex: 999,
    top: 40,
    width: 120,
    borderRadius: 5,
    borderWidth: 1,
  },
  optionsDropdownAbove: {
    top: -100,
  },
});
