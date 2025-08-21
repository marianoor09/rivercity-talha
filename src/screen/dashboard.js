import React, { useState, useRef, useEffect } from 'react';
import {
  Text,
  View,
  ScrollView,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import Navbar from '../component/Navbar';
import {
  LineChart,
  BarChart,
  PieChart,
  ProgressChart,
  ContributionGraph,
  StackedBarChart,
} from 'react-native-chart-kit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import {
  fetchAllBoards,
  fetchAllMembers,
  fetchUserDetails,
  getTicketChartData,
  fetchAllInvoicesThunk,
} from '../redux/main/mainThunk';
import { width } from '../../utils';
import Dropdown from '../component/Dropdown';
import XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import DatePicker from '../component/DatePicker';

function Dashboard() {
  const {darkMode, userData, invoices, invoicesLoading} = useSelector(state => state.auth);
  // console.log('USER Detail',userData)
  const [data, setData] = useState([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const [selectedYear, setSelectedYear] = useState([{ year: 2025 }]);
  const [boardLength, setBoardLength] = useState();
  // const [darkMode, setdarkMode] = useState(darkMode);
  const dispatch = useDispatch();
  const getUserDetails = async () => {
    try {
      const details = await dispatch(fetchUserDetails()).unwrap();
    } catch (err) {
      console.log('Error getting user details', err);
    }
  };
  const getAllBoards = async params => {
    try {
      const res = await dispatch(fetchAllBoards(params)).unwrap();
      setBoardLength(res.data.length);
    } catch (err) {
      console.log('errrrr', err);
    }
  };
  useEffect(() => {
    getUserDetails();
    getAllBoards({ archive: 0 });
  }, []);
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  const changeYear = async val => {
    setSelectedYear([val]);
    await getChartData(val);
  };
  const currentStyles = darkMode ? darkModeStyles : lightModeStyles;

  //   const togledata = (data) => {
  //     console.log("this is my toggle data", data);
  //     setdarkMode(data);
  //     AsyncStorage.setItem('theme', data ? 'dark' : 'light'); // Save theme preference
  //   };
  const labels = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const getChartData = async year => {
    try {
      const res = await dispatch(getTicketChartData({ year })).unwrap();
      if (res.data.length === 12) setData(res.data);
      else if (res.data.length <= 12)
        setData([...res.data, ...Array(12 - res.data.length).fill(0)]);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getChartData(2025);
  }, []);

  // Invoice filter states
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [invoiceFromDate, setInvoiceFromDate] = useState('');
  const [invoiceToDate, setInvoiceToDate] = useState('');
  const [selectedMethod, setSelectedMethod] = useState([]);
  const [selectedType, setSelectedType] = useState([]);
  const [selectedType2, setSelectedType2] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState([]);

  // Dropdown data (replace with real options if available)
  const methodOptions = [ {label: 'Square'}, {label: 'Cash'}, {label: 'Check'} ];
  const typeOptions = [ {label: 'Gutters'}, {label: 'Roofing'} ];
  const type2Options = [ {label: 'Retails'}, {label: 'Production'} ];
  const statusOptions = [ {label: 'UNPAID'}, {label: 'PAID'}, {label: 'PARTIAL'} ];

  // Handle filter
  const handleInvoiceFilter = () => {
    const params = {};
    if (invoiceSearch) params.search = invoiceSearch;
    if (selectedMethod.length > 0) params.payment_method = selectedMethod[0].label;
    if (selectedType.length > 0) params.invoice_type = selectedType[0].label;
    if (selectedType2.length > 0) params.invoice_type2 = selectedType2[0].label;
    if (selectedStatus.length > 0) params.status = selectedStatus.map(s => s.label);
    if (invoiceFromDate) params.from_date = invoiceFromDate;
    if (invoiceToDate) params.to_date = invoiceToDate;
    dispatch(fetchAllInvoicesThunk(params));
  };

  // Export to XLSX
  const exportInvoicesToXLSX = async () => {
    if (!invoices || invoices.length === 0) return;
    // Define headers and column order
    const headers = ['Invoice Number #', 'Estimator', 'Date Invoice', 'Customer Name', 'Email', 'Address', 'Project Manager', 'Payment Method', 'Gutters OR Roofing/Exteriors', 'Retail OR Production', 'Status', 'Paid Date', 'Amount'];
    const keys = ['invoice_number', 'estimator', 'created_at', 'customer_name', 'email', 'address', 'project_manager', 'payment_method', 'invoice_type', 'invoice_type2', 'status', 'paid_date', 'amount'];
    // Prepare data for worksheet
    const data = [headers, ...invoices.map(inv => keys.map(k => inv[k] || '-'))];
    // Create worksheet and workbook
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Invoices');
    // Write to buffer
    const wbout = XLSX.write(wb, {type: 'base64', bookType: 'xlsx'});
    // File path
    const filePath = `${RNFS.DocumentDirectoryPath}/invoices_export_${Date.now()}.xlsx`;
    // Write file
    await RNFS.writeFile(filePath, wbout, 'base64');
    // Share file
    await Share.open({url: `file://${filePath}`, type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  };

  // Date picker state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [activeDateField, setActiveDateField] = useState(null);
  const [dates, setDates] = useState({ from_date: null, to_date: null });

  // Update invoiceFromDate and invoiceToDate when dates state changes
  useEffect(() => {
    if (dates.from_date) setInvoiceFromDate(formatDate(dates.from_date));
    if (dates.to_date) setInvoiceToDate(formatDate(dates.to_date));
  }, [dates.from_date, dates.to_date]);

  function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  return (
    <>
      <Navbar title="Home" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View
          style={[
            styles.container,
            { backgroundColor: currentStyles.backgroundColor },
          ]}>
          <Text style={[styles.title, { color: currentStyles.textColor }]}>
            Welcome {userData?.name}
          </Text>
          <View style={styles.profileTickets}>
            <View
              style={{
                flexDirection: 'row',
                gap: 10,
                padding: 15,
                borderBottomWidth: 1,
                borderColor: '#fff',
              }}>
              {userData?.img && (
                <Image source={{ uri: userData.img }} style={styles.Profileimg} />
              )}

              <Text
                style={[styles.Profiletext, { color: currentStyles.textColor }]}>
                {userData?.name}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                padding: 15,
              }}>
              <View>
                <Text
                  style={[
                    styles.Profiletext,
                    { color: currentStyles.textColor },
                  ]}>
                  Open Tickets
                </Text>
                <Text
                  style={[
                    styles.Profiletext,
                    { color: currentStyles.textColor, marginTop: 13 },
                  ]}>
                  300
                </Text>
              </View>
              <View>
                <Text
                  style={[
                    styles.Profiletext,
                    { color: currentStyles.textColor },
                  ]}>
                  Boards
                </Text>
                <Text
                  style={[
                    styles.Profiletext,
                    { color: currentStyles.textColor, marginTop: 13 },
                  ]}>
                  {boardLength}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.profileTickets}>
            <View
              style={{
                gap: 10,
                padding: 15,
                borderBottomWidth: 1,
                borderColor: '#ccc',
              }}>
              <Text
                style={[styles.Profiletext, { color: currentStyles.textColor }]}>
                My Task
              </Text>
              <View
                style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text
                  style={[
                    styles.Profiletext,
                    { fontSize: 12, color: currentStyles.textColor },
                  ]}>
                  Task
                </Text>
                <Text
                  style={[
                    styles.Profiletext,
                    { fontSize: 12, color: currentStyles.textColor },
                  ]}>
                  Action
                </Text>
              </View>
            </View>
            <View style={{ padding: 15 }}>
              <View>
                <Text
                  style={[
                    {
                      fontSize: 12,
                      color: '#fff',
                      color: currentStyles.textColor,
                    },
                  ]}>
                  1 Review the diagram for the latest job and give review on it
                </Text>
                <View
                  style={{
                    width: '100%',
                    justifyContent: 'flex-end',
                    flexDirection: 'row',
                  }}>
                  <View style={styles.ViewBtn}>
                    <Text
                      style={{
                        color: '#fff',
                        textAlign: 'center',
                        color: currentStyles.textColor,
                      }}>
                      View
                    </Text>
                  </View>
                </View>
              </View>
              <View style={{ marginTop: 10 }}>
                <Text style={{ fontSize: 12, color: currentStyles.textColor }}>
                  1 Review the diagram for the latest job and give review on it
                </Text>
                <View
                  style={{
                    width: '100%',
                    justifyContent: 'flex-end',
                    flexDirection: 'row',
                  }}>
                  <View style={styles.ViewBtn}>
                    <Text
                      style={{
                        color: currentStyles.textColor,
                        textAlign: 'center',
                      }}>
                      View
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
          <View
            style={[
              styles.chartContainer,
              { backgroundColor: currentStyles.backgroundColor },
            ]}>
            <Text style={{ color: currentStyles.textColor }}>Total Tickets</Text>
            {/* <TouchableOpacity
              style={{
                borderWidth: 0.5,
                borderRadius: 10,
                padding: 5,
                borderColor: currentStyles.textColor,
              }}>
              <Text>2025</Text>
            </TouchableOpacity> */}
            <Dropdown
              padding={4}
              data={[
                { year: 2025 },
                { year: 2024 },
                { year: 2023 },
                { year: 2022 },
                { year: 2021 },
              ]}
              selectedItems={selectedYear}
              toggleSelection={changeYear}
              primaryColor={currentStyles.backgroundColor}
              title={'year'}
              // placeholder={'Select Bouncie vehicle'}
              textColor={currentStyles.textColor}
            />
          </View>
        </View>

        <View
          style={{
            width: width,
            backgroundColor: currentStyles.backgroundColor,
          }}>
          <LineChart
            data={{
              labels: [
                'Jan',
                'Feb',
                'Mar',
                'Apr',
                'May',
                'Jun',
                'Jul',
                'Aug',
                'Sep',
                'Oct',
                'Nov',
                'Dec',
              ],
              datasets: [
                {
                  data: data,
                  strokeWidth: 0.5,
                },
              ],
            }}
            width={width}
            height={200}
            yAxisInterval={1}
            chartConfig={{
              backgroundColor: currentStyles.backgroundColor,
              backgroundGradientFrom: currentStyles.backgroundColor,
              backgroundGradientTo: currentStyles.backgroundColor,
              decimalPlaces: 0,
              propsForHorizontalLabels: {
                fontSize: 8,
              },
              propsForVerticalLabels: {
                fontSize: 8,
              },
              color: (opacity = 1) =>
                `rgba(${darkMode ? 255 : 0}, ${darkMode ? 255 : 0}, ${darkMode ? 255 : 0
                }, ${opacity})`, // Adjust line color based on theme
              labelColor: (opacity = 1) =>
                `rgba(${darkMode ? 255 : 0}, ${darkMode ? 255 : 0}, ${darkMode ? 255 : 0
                }, ${opacity})`, // Light mode text color black, dark mode white
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '4',
                strokeWidth: '1',
                stroke: currentStyles.borderColor, // Use the border color for dots
              },
            }}
            style={{ left: -20 }}
          />
          <View style={styles.invoice}>
            <View style={{flexDirection:'row', gap:8}}>
              <View
                style={[
                  styles.searchBox,
                  { borderColor: darkMode ? '#fff' : 'grey', borderWidth: 0.5 },
                ]}>
                <Image
                  source={require('../assets/search.png')}
                  style={{
                    width: 18,
                    height: 18,
                    tintColor: currentStyles.textColor,
                  }}
                />
                <TextInput
                  style={[
                    styles.searchInput,
                    {
                      color: currentStyles.textColor,
                    },
                  ]}
                  placeholder="Search "
                  numberOfLines={1}
                  placeholderTextColor={currentStyles.textColor}
                // value={searchVal}
                />
              </View>
              <View  style={[
                  styles.searchBox,
                  { borderColor: darkMode ? '#fff' : 'grey', borderWidth: 0.5 },
                ]}>
                <Text
                  style={{
                    color: currentStyles.textColor,
                    textAlign: 'center',
                  }}>
                  Filter Date
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Invoices Section Start */}
        <View style={{
          // margin: 15,
          backgroundColor: currentStyles.backgroundColor,
          // borderRadius: 14,
          padding: 16,
          borderWidth: 1,
          borderColor: '#29314B',
          // width: "97%"
        }}>
          <Text style={{
            color: currentStyles.textColor,
            fontSize: 28,
            fontWeight: 'bold',
            marginBottom: 16,
          }}>
            Invoices
          </Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 12}}>
            <View style={{flex: 1, minWidth: 120}}>
              <TextInput
                style={{backgroundColor: '#222846', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: '#fff'}}
                placeholder="Search"
                placeholderTextColor="#888"
                value={invoiceSearch}
                onChangeText={setInvoiceSearch}
              />
            </View>
            <View style={{flex: 1, minWidth: 120}}>
              <TouchableOpacity
                style={{backgroundColor: '#222846', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8}}
                onPress={() => { setActiveDateField('from_date'); setShowDatePicker(true); }}
              >
                <Text style={{color: '#fff'}}>
                  {invoiceFromDate ? invoiceFromDate : 'From Date (YYYY-MM-DD)'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{flex: 1, minWidth: 120}}>
              <TouchableOpacity
                style={{backgroundColor: '#222846', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8}}
                onPress={() => { setActiveDateField('to_date'); setShowDatePicker(true); }}
              >
                <Text style={{color: '#fff'}}>
                  {invoiceToDate ? invoiceToDate : 'To Date (YYYY-MM-DD)'}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{flex: 1, minWidth: 120}}>
              <Dropdown
                data={methodOptions}
                selectedItems={selectedMethod}
                toggleSelection={item => setSelectedMethod([item])}
                title={'label'}
                textColor={'#888'}
                primaryColor={'#222846'}
                placeholder={'Select Method'}
              />
            </View>
            <View style={{flex: 1, minWidth: 120}}>
              <Dropdown
                data={typeOptions}
                selectedItems={selectedType}
                toggleSelection={item => setSelectedType([item])}
                title={'label'}
                textColor={'#888'}
                primaryColor={'#222846'}
                placeholder={'Select Type'}
              />
            </View>
            <View style={{flex: 1, minWidth: 120}}>
              <Dropdown
                data={type2Options}
                selectedItems={selectedType2}
                toggleSelection={item => setSelectedType2([item])}
                title={'label'}
                textColor={'#888'}
                primaryColor={'#222846'}
                placeholder={'Select Type2'}
              />
            </View>
            <View style={{flex: 1, minWidth: 120}}>
              <Dropdown
                data={statusOptions}
                selectedItems={selectedStatus}
                toggleSelection={item => {
                  // Toggle multi-select
                  setSelectedStatus(prev => {
                    const exists = prev.find(s => s.label === item.label);
                    if (exists) return prev.filter(s => s.label !== item.label);
                    return [...prev, item];
                  });
                }}
                title={'label'}
                textColor={'#888'}
                primaryColor={'#222846'}
                placeholder={'Select Status'}
              />
            </View>
            <TouchableOpacity onPress={handleInvoiceFilter} style={{backgroundColor: '#2563eb', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 10, marginLeft: 8}}>
              <Text style={{color: '#fff', fontWeight: 'bold'}}>Filter</Text>
            </TouchableOpacity>
            <View style={{flex: 1}} />
            <TouchableOpacity onPress={exportInvoicesToXLSX} style={{backgroundColor: 'green', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 10, alignSelf: 'flex-end'}}>
              <Text style={{color: '#fff', fontWeight: 'bold'}}>Export</Text>
            </TouchableOpacity>
          </View>
          {/* Table Header & Body Combined */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop: 10}}>
            <View>
              {/* Header */}
              {(() => {
                const headers = ['Invoice Number #', 'Estimator', 'Date Invoice', 'Customer Name', 'Email', 'Address', 'Project Manager', 'Payment Method', 'Gutters OR Roofing/Exteriors', 'Retail OR Production', 'Status', 'Paid Date', 'Amount'];
                const columnWidths = [140, 140, 140, 140, 180, 180, 140, 160, 180, 180, 120, 140, 120];
                return (
                  <View style={{flexDirection: 'row', borderBottomWidth: 1, borderColor: '#444', paddingBottom: 8}}>
                    {headers.map((header, idx) => (
                      <Text
                        key={idx}
                        style={{
                          color: currentStyles.textColor,
                          fontWeight: 'bold',
                          width: columnWidths[idx],
                          minWidth: columnWidths[idx],
                          maxWidth: columnWidths[idx],
                          marginRight: 8,
                          fontSize: 13,
                          paddingVertical: 8,
                          paddingHorizontal: 6,
                          flexWrap: 'wrap',
                        }}
                      >
                        {header}
                      </Text>
                    ))}
                  </View>
                );
              })()}
              {/* Body */}
              {invoicesLoading ? (
                <View style={{paddingVertical: 32, alignItems: 'center'}}>
                  <Text style={{color: currentStyles.textColor, fontSize: 16}}>Loading...</Text>
                </View>
              ) : invoices && invoices.length > 0 ? (
                invoices.map((inv, idx) => {
                  const columnWidths = [140, 140, 140, 140, 180, 180, 140, 160, 180, 180, 120, 140, 120];
                  const rowData = [
                    inv.invoice_number || '-',
                    inv.estimator || '-',
                    inv.created_at || '-',
                    inv.customer_name || '-',
                    inv.email || '-',
                    inv.address || '-',
                    inv.project_manager || '-',
                    inv.payment_method || '-',
                    inv.invoice_type || '-',
                    inv.invoice_type2 || '-',
                    inv.status || '-',
                    inv.paid_date || '-',
                    inv.amount || '-',
                  ];
                  return (
                    <View key={idx} style={{flexDirection: 'row', borderBottomWidth: 1, borderColor: '#222', paddingVertical: 10, alignItems: 'center'}}>
                      {rowData.map((cell, cidx) => (
                        <Text
                          key={cidx}
                          style={{
                            color: currentStyles.textColor,
                            width: columnWidths[cidx],
                            minWidth: columnWidths[cidx],
                            maxWidth: columnWidths[cidx],
                            marginRight: 8,
                            fontSize: 12,
                            paddingHorizontal: 6,
                            flexWrap: 'wrap',
                          }}
                        >
                          {cell}
                        </Text>
                      ))}
                    </View>
                  );
                })
              ) : (
                <View style={{paddingVertical: 32, alignItems: 'center'}}>
                  <Text style={{color: currentStyles.textColor, fontSize: 16}}>No Record Found. Please use Filters</Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
        {/* Invoices Section End */}
      </ScrollView>
      {/* DatePicker Modal */}
      {showDatePicker && (
        <DatePicker
          setShowDatePicker={setShowDatePicker}
          dates={dates}
          setDates={setDates}
          mode="date"
          activeDateField={activeDateField}
        />
      )}
    </>
  );
}
const styles = StyleSheet.create({
  searchInput: {
    paddingVertical: 0,
    paddingHorizontal: 2,
    width: '100%',
    flexShrink: 1,
    height: '100%',
  },
  searchBox: {
    borderWidth: 1,
    borderColor: '#ccc',
    height: 41,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    width:'48%',
    
  },
  invoice: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginTop: 15,
    padding: 10,
    width: '90%',
    margin: 'auto'
  },
  container: {
    backgroundColor: '#181D33',
    padding: 15,
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 20,
  },
  profileTickets: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginTop: 15,
  },
  Profileimg: {
    width: 37,
    height: 37,
    borderRadius: 37,
  },
  Profiletext: {
    color: '#fff',
    fontSize: 18,
  },
  ViewBtn: {
    borderColor: '#ccc',
    borderWidth: 1,
    width: 60,
    borderRadius: 14,
    padding: 3,
    marginTop: 10,
  },
  chartContainer: {
    backgroundColor: '#29314B',
    padding: 8,
    marginTop: 15,
    flexDirection: 'row',
    borderRadius: 14,
    justifyContent: 'space-between', // Centers the chart vertically
    alignItems: 'center', // Centers the chart horizontally
    flex: 1,
  },
});
export default Dashboard;
