import React, {useEffect, useState} from 'react';
import {
  Text,
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  TouchableWithoutFeedback,
  Platform,
  Pressable,
  Image,
  ScrollView,
} from 'react-native';
import {width} from '../../utils';
import {useDispatch, useSelector} from 'react-redux';
import {darkModeStyles, lightModeStyles} from '../../utils';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import FastImage from 'react-native-fast-image';
import {createCustomInvoice, getArcsiteData} from '../redux/main/mainThunk';
import Toast from 'react-native-toast-message';
export const RadioRow = ({label, selected, onPress, color}) => (
  <TouchableOpacity style={styles.radioRow} onPress={onPress}>
    <View style={[styles.radioOuter, {borderColor: color}]}>
      {selected && (
        <View style={[styles.radioInner, {backgroundColor: color}]} />
      )}
    </View>
    <Text style={[styles.radioLabel, {color}]}>{label}</Text>
  </TouchableOpacity>
);

const InvoiceModal = ({setShowInvoice, data, images, isArcsite}) => {
  const {darkMode} = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;
  const scale = Platform.OS === 'ios' ? 0.7 : 1;

  const [products, setProducts] = useState([]);

  // Toggle states
  const [showQtyPrice, setShowQtyPrice] = useState(false);
  const [showMarkup, setShowMarkup] = useState(false);
  const [showTax, setShowTax] = useState(false);
  const [discount, setDiscount] = useState('0');
  const [markupValue, setMarkupValue] = useState('0');
  const [invoiceImages, setInvoiceImages] = useState(images);
  const [paymentMethod, setPaymentMethod] = useState('Bill.com');
  const [invoiceType, setInvoiceType] = useState('Gutters');
  const [customerType, setCustomerType] = useState('Retails');
  // Add Product Modal State
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [taxValue, setTaxValue] = useState('0');
  const [showImages, setShowImages] = useState(false);
  useEffect(() => {
    images && setInvoiceImages(images);
  }, [images]);

  useEffect(() => {
    isArcsite && getArcsiteItem();
  }, []);
  useEffect(() => {
    // Populate form with existing invoice data when duplicating
    if (data?.existingInvoiceData) {
      const existingData = data.existingInvoiceData;

      // Set all the form states
      setPaymentMethod(existingData.paymentMethod || 'Square');
      setInvoiceType(existingData.invoiceType || 'Gutters');
      setCustomerType(existingData.customerType || 'Retails');
      setDiscount(existingData.discount || '0');
      setMarkupValue(existingData.markup || '0');
      setTaxValue(existingData.tax || '0');

      // Set products
      if (existingData.products && existingData.products.length > 0) {
        setProducts(existingData.products);
      }

      // Set toggle states based on existing data
      setShowQtyPrice(true); // Always show for duplicates since we have the data
      setShowMarkup(parseFloat(existingData.markup || '0') > 0);
      setShowTax(parseFloat(existingData.tax || '0') > 0);
    }
  }, [data]);
  const getArcsiteItem = async () => {
    try {
      const res = await dispatch(getArcsiteData(data.id)).unwrap();
      setProducts(
        res.data.line_items.map(elem => {
          return {...elem, price: elem.total / elem.quantity};
        }),
      );
      setDiscount(res?.data?.discount?.toString().replace(/-+/, '') || '0');
      setMarkupValue(res?.data?.markup?.toString() || '0');
      setTaxValue(
        res.data?.taxes?.reduce(
          (accumulator, currentValue) => accumulator + currentValue.total,
          0,
        ) || '0',
      );
    } catch (err) {
      console.log('err', err);
    }
  };
  const handleTaxChange = text => {
    let cleanedText = text;
    if (text !== '0' && !text.startsWith('0.')) {
      cleanedText = text.replace(/^0+/, '');
      if (cleanedText === '') cleanedText = '0';
    }
    const parts = cleanedText.split('.');
    if (parts.length > 2) return;
    setTaxValue(cleanedText);
  };
  // Update discount handling
  const handleDiscountChange = text => {
    let cleanedText = text;
    if (text !== '0' && !text.startsWith('0.')) {
      cleanedText = text.replace(/^0+/, '');
      if (cleanedText === '') {
        cleanedText = '0';
      }
    }
    const parts = cleanedText.split('.');
    if (parts.length > 2) {
      return;
    }
    setDiscount(cleanedText);
  };

  // Update markup handling
  const handleMarkupChange = text => {
    let cleanedText = text;
    if (text !== '0' && !text.startsWith('0.')) {
      cleanedText = text.replace(/^0+/, '');
      if (cleanedText === '') {
        cleanedText = '0';
      }
    }
    const parts = cleanedText.split('.');
    if (parts.length > 2) {
      return;
    }
    setMarkupValue(cleanedText);
  };

  // Function to update quantity
  const updateQty = (id, qty) => {
    setProducts(prev =>
      prev.map(item =>
        item.id === id
          ? {...item, quantity: Math.max(0, parseInt(qty) || 0)}
          : item,
      ),
    );
  };

  // Function to delete product
  const deleteProduct = elem => {
    setProducts(prev =>
      prev.filter(item => item.product_id !== elem.product_id),
    );
  };
  // Function to add new product
  const addProduct = () => {
    if (!newItemName || !newItemPrice || !newItemQty) return;

    const newProduct = {
      id: Date.now().toString(),
      name: newItemName,
      price: parseFloat(newItemPrice),
      quantity: parseInt(newItemQty),
      total: parseFloat(newItemPrice) * parseInt(newItemQty),
    };
    console.log(newProduct);
    setProducts(prev => [...prev, newProduct]);

    // Reset fields and close modal
    setNewItemName('');
    setNewItemPrice('');
    setNewItemQty('');
    setIsModalVisible(false);
  };
  const updatePrice = (id, price) => {
    setProducts(prev =>
      prev.map(item =>
        item.id === id ? {...item, price: parseFloat(price) || 0} : item,
      ),
    );
  };
  // Calculate totals
  const subtotal = products.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );

  const discountValue = parseFloat(discount) || 0;
  const markup = showMarkup ? parseFloat(markupValue) || 0 : 0;
  const tax = showTax ? parseFloat(taxValue) || 0 : 0;
  const total = subtotal + markup + tax - discountValue;
  if (total < 0) {
    setDiscount(`${subtotal + markup + tax}`);
  }

  const deleteInvoiceImage = image => {
    setInvoiceImages(invoiceImages.filter(elem => elem.id !== image.id));
  };
  const createInvoice = async () => {
    const formData = new FormData();
    if (products.length <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'There are no products in the invoice',
      });
      return;
    }

    products.forEach((item, index) => {
      formData.append(`line_items[${index}][name]`, item.name);
      showQtyPrice &&
        formData.append(`line_items[${index}][price]`, item.price);
      showQtyPrice &&
        formData.append(`line_items[${index}][quantity]`, item.quantity);
      formData.append(`line_items[${index}][total]`, item.total);
    });
    showImages &&
      invoiceImages.forEach(item => {
        formData.append('invoice_import_images[]', item.attachment);
      });
    formData.append('email', data.email);
    formData.append('roofer__contractor', data.customerName);
    formData.append('phone_no', data.phoneNumber);
    formData.append('ticket_id', data.id);
    formData.append('tax', -tax);
    formData.append('markup', markup);
    formData.append('invoice_type', invoiceType);
    formData.append('invoice_type2', customerType);
    formData.append('payment_method', paymentMethod);

    console.log(formData);
    try {
      const res = await dispatch(createCustomInvoice(formData)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res.message,
      });
      setShowInvoice(false);
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message || 'Failed to create invoice',
      });
    }
  };
  const {textColor, backgroundColor} = currentStyles;

  return (
    <View style={styles.modalContainer}>
      <TouchableWithoutFeedback onPress={() => setShowInvoice(false)}>
        <View style={styles.background} />
      </TouchableWithoutFeedback>

      <View style={[styles.modalContent, {backgroundColor: backgroundColor}]}>
        <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
          <Text style={[styles.headerText, {color: textColor}]}>
            {data?.existingInvoiceData
              ? 'Duplicate Invoice'
              : 'Create Custom Invoice'}
          </Text>

          <Text style={[styles.companyName, {color: textColor}]}>
            River City Gutters & Exteriors
          </Text>
          <Text style={{color: textColor}}>850 Schneider Dr.</Text>
          <Text style={{color: textColor}}>Unit IJ</Text>
          <Text style={{color: textColor}}>Cibolo, TX 78108</Text>
          <Text style={{color: textColor}}>210-301-0036</Text>
          <Text style={[styles.companyName, {color: textColor}]}>
            Customer Details
          </Text>
          <Text style={{color: textColor}}>Name : {data.customerName}</Text>
          <Text style={{color: textColor}}>Email : {data.email}</Text>

          {/* Toggle Switches */}
          <View style={[styles.toggleContainer]}>
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, {color: textColor}]}>
                Qty/Price
              </Text>
              <Switch
                value={showQtyPrice}
                onValueChange={setShowQtyPrice}
                style={{transform: [{scale}]}}
              />
            </View>
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, {color: textColor}]}>
                Markup
              </Text>
              <Switch
                value={showMarkup}
                onValueChange={setShowMarkup}
                style={{transform: [{scale}]}}
              />
            </View>
            <View style={styles.toggleRow}>
              <Text style={[styles.toggleLabel, {color: textColor}]}>Tax</Text>
              <Switch
                value={showTax}
                onValueChange={setShowTax}
                style={{transform: [{scale}]}}
              />
            </View>
          </View>
          {/* ───────────── Payment Method ───────────── */}
          <View style={styles.radioGroup}>
            <Text style={[styles.radioHeader, {color: textColor}]}>
              Payment Method
            </Text>
            <View style={{flexDirection: 'row', gap: 10}}>
              <RadioRow
                label="Square"
                selected={paymentMethod === 'Square'}
                onPress={() => setPaymentMethod('Square')}
                color={textColor}
              />
              <RadioRow
                label="Bill.com"
                selected={paymentMethod === 'Bill.com'}
                onPress={() => setPaymentMethod('Bill.com')}
                color={textColor}
              />
            </View>
          </View>

          {/* ───────────── Invoice Type ───────────── */}
          <View style={styles.radioGroup}>
            <Text style={[styles.radioHeader, {color: textColor}]}>
              Invoice Type
            </Text>
            <View style={{flexDirection: 'row', gap: 10}}>
              <RadioRow
                label="Gutters"
                selected={invoiceType === 'Gutters'}
                onPress={() => setInvoiceType('Gutters')}
                color={textColor}
              />
              <RadioRow
                label="Roofing/Exteriors"
                selected={invoiceType === 'Roofing/Exteriors'}
                onPress={() => setInvoiceType('Roofing/Exteriors')}
                color={textColor}
              />
            </View>
          </View>

          {/* ───────────── Customer Type ───────────── */}
          <View style={styles.radioGroup}>
            <View style={{flexDirection: 'row', gap: 10}}>
              <RadioRow
                label="Retails"
                selected={customerType === 'Retails'}
                onPress={() => setCustomerType('Retails')}
                color={textColor}
              />
              <RadioRow
                label="Roofer/Contractor"
                selected={customerType === 'Roofer/Contractor'}
                onPress={() => setCustomerType('Roofer/Contractor')}
                color={textColor}
              />
            </View>
          </View>

          {/* Invoice Table Header */}
          <View style={[styles.tableHeader, {borderColor: textColor}]}>
            <Text style={[styles.columnHeader, {flex: 2, color: textColor}]}>
              Product Name
            </Text>
            {showQtyPrice && (
              <>
                <Text
                  style={[
                    styles.columnHeader,
                    {
                      flex: 1,
                      color: textColor,
                    },
                  ]}>
                  Qty
                </Text>
                <Text
                  style={[
                    styles.columnHeader,
                    {
                      flex: 1,
                      color: textColor,
                    },
                  ]}>
                  Price
                </Text>
              </>
            )}
            <Text
              style={[
                styles.columnHeader,
                {
                  flex: 1,
                  color: textColor,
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
                  textAlign: 'right',
                },
              ]}>
              Action
            </Text>
          </View>

          {/* Product List */}
          {products.length === 0 ? (
            <Text style={[styles.noProductsText, {color: textColor}]}>
              No items
            </Text>
          ) : (
            <FlatList
              data={products}
              keyExtractor={item => item.id}
              renderItem={({item}) => (
                <View style={styles.productRow}>
                  <Text style={{flex: 1.9, color: textColor}}>{item.name}</Text>

                  {showQtyPrice && (
                    <>
                      <View style={{flex: 1}}>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              color: textColor,
                              borderColor: textColor,
                            },
                          ]}
                          keyboardType="numeric"
                          value={String(item.quantity)}
                          onChangeText={text => updateQty(item.id, text)}
                        />
                      </View>
                      <View style={{flex: 1}}>
                        <TextInput
                          style={[
                            styles.input,
                            {
                              color: currentStyles.textColor,
                              borderColor: currentStyles.textColor,
                            },
                          ]}
                          keyboardType="numeric"
                          value={String(item.price)}
                          onChangeText={text => updatePrice(item.id, text)}
                        />
                      </View>
                    </>
                  )}
                  <Text style={{flex: 1, color: textColor}}>
                    ${item.quantity * item.price}
                  </Text>

                  <TouchableOpacity
                    style={styles.trashCan}
                    onPress={() => deleteProduct(item)}>
                    <Text style={{color: 'red', fontWeight: 'bold'}}>🗑</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )}

          {/* Add Product Button */}

          {/* Totals Section */}
          <View style={{marginTop: 10}}>
            <View style={styles.totalRow}>
              <Text style={{color: textColor, fontWeight: 'bold'}}>
                Subtotal
              </Text>
              <Text style={{color: textColor}}>${subtotal}</Text>
            </View>
            {/* Discount Input */}
            <View style={styles.totalRow}>
              <Text
                style={{color: currentStyles.textColor, fontWeight: 'bold'}}>
                Discount
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: currentStyles.textColor,
                    borderColor: currentStyles.textColor,
                    width: 100,
                    textAlign: 'right',
                  },
                ]}
                keyboardType="numeric"
                value={discount}
                onChangeText={handleDiscountChange}
              />
            </View>
            {showMarkup && (
              <View style={styles.totalRow}>
                <Text
                  style={{color: currentStyles.textColor, fontWeight: 'bold'}}>
                  Markup
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: currentStyles.textColor,
                      borderColor: currentStyles.textColor,
                      width: 100,
                      textAlign: 'right',
                    },
                  ]}
                  keyboardType="numeric"
                  value={markupValue}
                  onChangeText={handleMarkupChange}
                />
              </View>
            )}
            {showTax && (
              <View style={styles.totalRow}>
                <Text style={{color: textColor, fontWeight: 'bold'}}>Tax</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: currentStyles.textColor,
                      borderColor: currentStyles.textColor,
                      width: 100,
                      textAlign: 'right',
                    },
                  ]}
                  keyboardType="numeric"
                  value={taxValue}
                  onChangeText={handleTaxChange}
                />
              </View>
            )}

            <View
              style={[
                styles.totalRow,
                styles.totalBorder,
                {borderColor: textColor},
              ]}>
              <Text
                style={{
                  color: textColor,
                  fontWeight: 'bold',
                  fontSize: 16,
                }}>
                Total
              </Text>
              <Text style={{color: textColor, fontSize: 16}}>${total}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.submitBtn,
              {backgroundColor: textColor, width: '40%', marginTop: 10},
            ]}
            onPress={() => setShowImages(!showImages)}>
            <Text style={[styles.submitText, {color: backgroundColor}]}>
              Import Images
            </Text>
          </TouchableOpacity>
          {showImages && (
            <ScrollView style={{marginTop: 10}} horizontal>
              {invoiceImages.map((elem, index) => {
                return (
                  <View key={index} style={{marginRight: 10}}>
                    <FastImage
                      source={{
                        uri: elem.s3_url,
                        priority: FastImage.priority.high,
                      }}
                      style={{height: 100, width: 100}}
                    />
                    <Pressable
                      style={styles.imageSettingIcon}
                      onPress={() => deleteInvoiceImage(elem)}>
                      <Text>x</Text>
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
          )}

          {/* Bottom Section buttons */}
          <View style={styles.bottomSectionBtns}>
            <TouchableOpacity
              style={[styles.submitBtn, {backgroundColor: textColor}]}
              onPress={() => setIsModalVisible(true)}>
              <Text style={[styles.submitText, {color: backgroundColor}]}>
                Add Item
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, {backgroundColor: textColor}]}
              onPress={createInvoice}>
              <Text style={[styles.submitText, {color: backgroundColor}]}>
                Create Invoice
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </View>

      {/* Add Product Modal */}

      {isModalVisible && (
        <TouchableWithoutFeedback
          onPress={() => setIsModalVisible(false)}
          accessible={false}>
          <View style={styles.modalContainer}>
            <TouchableWithoutFeedback accessible={false}>
              <View
                style={[
                  styles.modalContent,
                  {backgroundColor: backgroundColor, paddingHorizontal: 15},
                ]}>
                <Text style={[styles.headerText, {color: textColor}]}>
                  Add New Product
                </Text>

                <TextInput
                  style={[
                    styles.modalInputs,
                    {color: textColor, borderColor: textColor},
                  ]}
                  placeholder="Item Name"
                  placeholderTextColor={textColor}
                  value={newItemName}
                  onChangeText={setNewItemName}
                />
                <TextInput
                  style={[
                    styles.modalInputs,
                    {color: textColor, borderColor: textColor},
                  ]}
                  placeholder="Item Price"
                  placeholderTextColor={textColor}
                  keyboardType="numeric"
                  value={newItemPrice}
                  onChangeText={setNewItemPrice}
                />
                <TextInput
                  style={[
                    styles.modalInputs,
                    {color: textColor, borderColor: textColor},
                  ]}
                  placeholderTextColor={textColor}
                  placeholder="Item Quantity"
                  keyboardType="numeric"
                  value={newItemQty}
                  onChangeText={setNewItemQty}
                />
                <View style={styles.bottomSectionBtns}>
                  <TouchableOpacity
                    style={[styles.submitBtn, {backgroundColor: textColor}]}
                    onPress={addProduct}>
                    <Text style={[styles.submitText, {color: backgroundColor}]}>
                      Add Item
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setIsModalVisible(false)}
                    style={[styles.submitBtn, {backgroundColor: textColor}]}>
                    <Text
                      style={{
                        color: currentStyles.backgroundColor,
                        textAlign: 'center',
                        fontSize: 12,
                      }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      )}
    </View>
  );
};

export default React.memo(InvoiceModal);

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
    maxHeight: '90%',
    padding: 10,
  },
  headerText: {
    fontWeight: '600',
    fontSize: 20,
    textAlign: 'center',
    marginVertical: 10,
  },
  companyName: {fontWeight: '600', fontSize: 16},
  toggleContainer: {marginTop: 10},
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  toggleLabel: {fontSize: 14, fontWeight: 'bold'},
  tableHeader: {flexDirection: 'row', borderBottomWidth: 1, paddingVertical: 5},
  columnHeader: {fontWeight: 'bold'},
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Platform.OS === 'ios' ? 5 : 0,
  },
  input: {width: '65%', borderBottomWidth: 1},
  trashCan: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  radioGroup: {marginVertical: 5},
  radioHeader: {fontSize: 16, fontWeight: '700', marginBottom: 5},
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Platform.OS === 'ios' ? 4 : 2,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  radioLabel: {fontSize: 14},
});
