import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  ActivityIndicator,
  BackHandler,
  Platform,
  Switch,
  TouchableWithoutFeedback,
} from 'react-native';
import Navbar from '../component/Navbar';
import { WebView } from 'react-native-webview';
import ColorPicker from 'react-native-wheel-color-picker';
import {
  addColumnsToBoard,
  addMembersToBoard,
  createBoardTicket,
  deleteColumn,
  deleteTicket,
  fetchBoardDetails,
  generateReportForBoard,
  getAllFields,
  getAllReportTemplate,
  getTicketColumns,
  loadMoreTicket,
  moveTicket,
  sendNiceJob,
  toggleArchive,
  toggleVetted,
  updateColumnName,
} from '../redux/main/mainThunk';
import { useDispatch, useSelector } from 'react-redux';
import DragScreen from '../component/DragScreen';
import { downloadReport, height } from '../../utils';
import Dragable from '../component/Dragable';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import CustomDropdown from '../component/CustomDropdown';
import MultiSelectDropdown from '../component/MultiSelectDropdown';
import Toast from 'react-native-toast-message';
import DateTimePicker from '@react-native-community/datetimepicker';
import RowRepository from '../component/DraggableBoard/lib/RowRepository';
import Board from '../component/DraggableBoard/components/Board';
import { resetBoardDetails, resetTicketDetails } from '../redux/main/mainSlice';
import FastImage from 'react-native-fast-image';
import Dropdown from '../component/Dropdown';
import Row from '../component/Row';
import ConfirmationModal from '../component/ConfirmationModal';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DatePicker from '../component/DatePicker';
import CheckBox from '@react-native-community/checkbox';
import Clipboard from '@react-native-clipboard/clipboard';
import { api } from '../api/ApiServer';
const { width } = Dimensions.get('window');

const BoardsDetail = ({ route, navigation }) => {
  const {
    darkMode: isDarkMode,
    loading,
    boards,
  } = useSelector(state => state.auth);
  const itemWidth = useSharedValue(width * 0.6);
  const { board } = route.params;
  // console.log(board, "this is board please see this")
  const [selectedBoard, setSelectedBoard] = useState([]);
  const [fieldsToShow, setFieldsToShow] = useState([]);
  const [editColumnVisible, setEditColumnVisible] = useState(false);
  const [columnOptionsId, setColumnOptionsId] = useState('');
  const [editedColumnData, setEditedColumnData] = useState(null);
  const [dltColumn, setDltColumn] = useState(null);
  const [dltTicket, setDltTicket] = useState(null);
  const [reportTemplate, setReportTemplate] = useState([]);
  const [selectedReportTemplate, setSelectedReportTemplate] = useState([]);
  const [columnIdsForCheckbox, setColumnIdsForCheckbox] = useState([]);
  const [checkboxes, setCheckBoxes] = useState({});
  const [customFields, setCustomFields] = useState([]);
  const [selectedIdsForCheckbox, setSelectedIdsForCheckbox] = useState([]);
  const [settingModal, setSettingModal] = useState(false);
  const [generateLoader, setGenerateLoader] = useState(false);
  const dispatch = useDispatch();
  const abortControllerRef = useRef(new AbortController());
  const [selectedColor, setSelectedColor] = useState('');
  const [boardBackgroundColor, setBoardBackgroundColor] = useState(board?.color);
  const columnFilter = [
    {
      filter: 'Date created (newest first)',
      column_name: 'created_at',
      order_by: 'asc',
    },
    {
      filter: 'Date created (oldest first)',
      column_name: 'created_at',
      order_by: 'desc',
    },
    { filter: 'Due Date', column_name: 'due_date', order_by: 'desc' },
  ];
  const [activeFilterData, setActiveFilterData] = useState({
    filter: '',
  });
  const [dates, setDates] = useState({
    measuredDate: null,
  });
  const [activeDateField, setActiveDateField] = useState(null);
  const [addCardColumnId, setAddCardColumnId] = useState(null);
  const [newCardText, setNewCardText] = useState('');
  const [addCardLoading, setAddCardLoading] = useState(false);

  const activateDatePicker = field => {
    setActiveDateField(field);
    setShowDatePicker(true);
  };
  const toggleSelection = async item => {
    setSelectedBoard([item]);
    // await dispatch(resetBoardDetails());
  };
  const toggleTemplateSelection = async item => {
    if (item.id == 0) {
      setSelectedReportTemplate([]);
      return;
    }
    setSelectedReportTemplate([item]);
    setCheckBoxes({});
    // await dispatch(resetBoardDetails());
  };
  const getFields = async () => {
    try {
      const res = await dispatch(getAllFields()).unwrap();
      setFieldsToShow(res.selectedFields);
    } catch (err) {
      console.log(err);
    }
  };
  const generateReport = async () => {
    if (
      selectedReportTemplate.length <= 0 &&
      Object.keys(checkboxes).length <= 0
    ) {
      Toast.show({
        type: 'error',
        text1: 'Required',
        text2: 'Please select atleast one template or custom field',
      });
    }
    try {
      setGenerateLoader(true);
      let data = {};
      if (selectedReportTemplate.length > 0) {
        data = {
          report_template: selectedReportTemplate[0].id,
          columns_id: selectedIdsForCheckbox,
          board_id: boardDetails.id,
        };
      } else {
        data = {
          report_fields: Object.keys(checkboxes),
          columns_id: selectedIdsForCheckbox,
          board_id: boardDetails.id,
        };
      }

      const res = await dispatch(generateReportForBoard(data)).unwrap();
      console.log(res);
      downloadReport(res?.download_url, res?.filename);
      Clipboard.setString(res.copy_text);

      setGenerateModal(false);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Report generated & text copied successfully',
      });
      setGenerateLoader(false);
    } catch (err) {
      console.log(err);
      setGenerateLoader(false);
      setGenerateModal(false);

      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Error getting report',
      });
    }
  };
  const getAllCustomFields = async () => {
    try {
      const res = await dispatch(getAllFields()).unwrap();
      setCustomFields(res.selectedFields);
    } catch (err) {
      console.log(err);
    }
  };
  const getAllTemplate = async () => {
    try {
      const res = await dispatch(getAllReportTemplate()).unwrap();
      setReportTemplate([
        { id: 0, report_name: 'Select Report Template' },

        ...res.data,
      ]);
    } catch (err) {
      console.log(err);
    }
  };

  const onDonePress = async () => {
    if (selectedBoard.length > 0) {
      try {
        rowRepository.registry.reset();
        console.log(selectedBoard);
        await dispatch(
          fetchBoardDetails({
            id: selectedBoard[0].id,
            signal: abortControllerRef?.current?.signal,
          }),
        ).unwrap();
      } catch (err) {
        console.log('err', err);
      }
    }
  };

  const {
    darkMode,
    boardDetails,
    userData,
    allMembers: members,
  } = useSelector(state => state.auth);
  const backAction = () => {
    rowRepository.registry.reset();
    dispatch(resetBoardDetails());
  };
  const cardStyle = useAnimatedStyle(() => {
    return {
      width: itemWidth.value, // Animated width
    };
  });
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  const [rowRepository, setRepository] = useState(
    new RowRepository(boardDetails?.columns),
  );
  const updateData = async () => {
    await rowRepository.updateData(boardDetails?.columns);
    setColumns(boardDetails?.columns);
    setColumnIdsForCheckbox(boardDetails.columns.map(elem => elem.id));
  };
  const handleEditBtn = elem => {
    setEditColumnVisible(true);
    setEditedColumnData(elem);
    setColumnOptionsId('');
  };
  const handleDltBtn = elem => {
    setDltColumn({ ...elem, visible: true });
    setColumnOptionsId('');
  };
  const handleDltTicketBtn = elem => {
    setDltTicket({ ...elem, visible: true });
  };
  const onDltColumn = async () => {
    if (dltColumn.ticket.length <= 0) {
      try {
        const res = await dispatch(deleteColumn(dltColumn.id)).unwrap();

        Toast.show({
          type: 'success',
          text1: 'Deleted',
          text2: res.message,
        });
        getBoardDetails();
        await rowRepository.registry.deleteColumn(dltColumn.id);
        setDltColumn(null);
      } catch (err) {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: 'An error occured while deleting column',
        });
        setDltColumn(null);

        console.log(err);
      }
    } else {
      setDltColumn();

      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Please delete all tickets from this column',
      });
    }
  };
  const onDltTicket = async () => {
    try {
      const res = await dispatch(
        deleteTicket({ ticket_id: dltTicket.id }),
      ).unwrap();

      Toast.show({
        type: 'success',
        text1: 'Deleted',
        text2: res.message,
      });
      getBoardDetails();

      await rowRepository.registry.removeItem(
        dltTicket.column_id,
        dltTicket.id,
      );
      setDltTicket(null);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'An error occured while deleting column',
      });
      setDltTicket(null);
    }
  };
  useEffect(() => {
    if (boardDetails) {
      updateData();
    }
  }, [boardDetails]);
  const vettedTogle = async () => {
    try {
      const res = await dispatch(
        toggleVetted({ ticket_id: vettedData.item.id }),
      ).unwrap();
      await getBoardDetails();
      setVettedData({ ...vettedData, modalValue: false });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res.message,
      });
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'toggle failed',
      });
    }
  };
  const niceJobToggle = async () => {
    try {
      const res = await dispatch(
        sendNiceJob({ ticket_id: niceJobData.item.id }),
      ).unwrap();
      await getBoardDetails();
      setNiceJobData({ ...niceJobData, modalValue: false });
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res.message,
      });
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message,
      });
      setNiceJobData({ ...niceJobData, modalValue: false });
    }
  };

  const onArchive = async () => {
    try {
      const res = await dispatch(
        toggleArchive({ board_id: boardDetails.id }),
      ).unwrap();
      await getBoardDetails();
      setArchive(false);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res.message,
      });
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'toggle failed',
      });
    }
  };
  const activateFilter = async (elem, columnId, paginationPage) => {
    setActiveFilterData(elem);
    setColumnOptionsId('');
    const data = {
      columnId,
      paginationPage,
      board_id: boardDetails?.id,
      column_name: elem.column_name,
      order_by: elem.order_by,
    };
    console.log(data);
    try {
      const res = await dispatch(getTicketColumns(data)).unwrap();
      console.log(res);
    } catch (err) {
      console.log(err);
    }
  };
  function renderRow(item) {
    let style = [styles.item];

    // Define what counts as "minimal" data
    const isMinimal =
      !item.project_manager &&
      !item.city &&
      !item.area &&
      !item.measure_date &&
      !item.removal_date &&
      !item.carpentry_sow &&
      !item.roof_install_date &&
      !item.gutter_sow &&
      !item.gutter_install_date &&
      !item.bouncie_car_name &&
      (!item.labels || item.labels.length === 0);

    return (
      <View style={style} key={item.id}>
        <View style={styles.itemContainer}>
          {item?.image && (
            <FastImage
              source={{
                uri: item?.image,
                priority: FastImage.priority.high,
              }}
              style={styles.image}
            />
          )}
          <View style={styles.contentContainer}>
            <View style={styles.fieldsContainer}>
              {/* For minimal cards, show Ticket Name as a field */}
              {isMinimal && item.ticket_name && (
                <Text style={[styles.title, styles.fieldText]} numberOfLines={1}>
                  Ticket Name: {item.ticket_name}
                </Text>
              )}
              {/* Existing fields rendering */}
              {fieldsToShow?.map((field, index) => {
                if (field === 'ticket_no' || field.column_name === 'email' || field.column_name === 'comments') return null;

                if (item[field.column_name]) {
                  return (
                    <Text
                      key={field.column_name}
                      style={[styles.title, styles.fieldText]}
                      numberOfLines={1}>
                      {field?.column_name
                        .replace(/_/g, ' ')
                        .replace(/\b\w/g, char => char.toUpperCase())}
                      : {item[field.column_name]}
                    </Text>
                  );
                } else if (item?.custom_fields?.[field.column_name]) {
                  return (
                    <Text
                      key={field.column_name}
                      style={[styles.title, styles.fieldText]}
                      numberOfLines={1}>
                      {field?.column_name
                        .replace(/_/g, ' ')
                        .replace(/\b\w/g, char => char.toUpperCase())}
                      : {item?.custom_fields?.[field.column_name]}
                    </Text>
                  );
                }
                return null;
              })}
              {item.bouncie_car_name && (
                <Text style={styles.title} numberOfLines={1}>
                  Car Name: {item.bouncie_car_name}
                </Text>
              )}
            </View>

            <View style={styles.labelsContainer}>
              {item?.labels?.map((elem, index) => (
                <View
                  key={index}
                  style={[styles.labelChip, { backgroundColor: elem.hex_color }]}>
                  <Text style={styles.labelText}>{elem.name}</Text>
                </View>
              ))}

              {item?.bouncie_car_imei && item?.active_appointments?.length > 0 && (
                <Text style={[styles.title, styles.bouncieText]}>
                  Track location:{' '}
                  {item.active_appointments.map((appt, idx) => (
                    <Text
                      key={appt.appointment_id || idx}
                      style={styles.bouncieLink}
                      onPress={() => handleBouncie(appt)}
                    >
                      {appt.name}
                      {idx < item.active_appointments.length - 1 ? ', ' : ''}
                    </Text>
                  ))}
                </Text>
              )}
            </View>

            <View style={styles.switchesContainer}>
              <View style={styles.vettedContainer}>
                <Text style={styles.switchLabel}>Vetted:</Text>

                <Switch
                  trackColor={{ false: '#767577', true: '#34C759' }}
                  ios_backgroundColor="#3e3e3e"
                  onValueChange={val => {
                    setVettedData({
                      modalValue: true,
                      item: item,
                      toggleValue: val,
                    });
                  }}
                  style={styles.switch}
                  shouldRasterizeIOS={true}
                  value={item.vetted === '1' ? true : false}
                />
              </View>
              <View style={styles.vettedContainer}>
                <Text style={styles.switchLabel}>Nice job:</Text>
                <Switch
                  trackColor={{ false: '#767577', true: '#34C759' }}
                  ios_backgroundColor="#3e3e3e"
                  onValueChange={val => {
                    if (item.nice_job === '1') return;
                    setNiceJobData({
                      modalValue: true,
                      item: item,
                      toggleValue: val,
                    });
                  }}
                  style={styles.switch}
                  shouldRasterizeIOS={true}
                  value={item.nice_job === '1' ? true : false}
                />
              </View>
            </View>
            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'Ticket Editing/Deletion'.toLowerCase()
            ) && (
                <View style={styles.AddFileContainer}>
                  <TouchableOpacity
                    style={styles.Addfile}
                    onPress={() => handleDltTicketBtn(item)}>
                    <Text style={styles.AddfileText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              )}


            <View style={styles.columnBottomArea}>
              {item.created_at && (
                <View style={styles.columnBottom}>
                  <Image
                    source={require('../assets/time.png')}
                    style={styles.Icontime}
                  />
                  <Text style={[styles.textDate, styles.dateTextBlue]}>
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
          </View>
        </View>
      </View>
    );
  }
  function renderColumnWrapper(column, index, columnComponent) {
    const isFirstColumn = index % 2 === 0;
    const backgroundColor = isFirstColumn ? '#000D23' : '#0000FF';
    return (
      <Animated.View
        key={`column-${index}`}
        style={[styles.column, cardStyle, { backgroundColor: column.color }]}>
        <Pressable
          style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          onPress={() => setColumnOptionsId('')}>
          <Text style={styles.columnHeader}>
            {column.name} ({column.ticket_count})
          </Text>
          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity
              onPress={() => {
                const isSelected = selectedIdsForCheckbox.includes(column.id);
                setSelectedIdsForCheckbox(prev =>
                  isSelected
                    ? prev.filter(id => id !== column.id)
                    : [...prev, column.id]
                );
              }}
              style={{
                width: 20,
                height: 20,
                borderRadius: 3,
                borderWidth: 1,
                borderColor: '#ccc',
                backgroundColor: 'transparent',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              {selectedIdsForCheckbox.includes(column.id) && (
                <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>
              )}
            </TouchableOpacity>
            <Pressable
              onPress={() => {
                if (columnOptionsId) setColumnOptionsId('');
                else setColumnOptionsId(column.id);
              }}>
              <Image
                source={require('../assets/tabler_dots.png')}
                style={{ width: 20, height: 20 }}
              />
            </Pressable>
          </View>
        </Pressable>

        {columnComponent}
        
        {addCardColumnId === column.id && (
          <View style={{ marginVertical: 8 }}>
            <TextInput
              value={newCardText}
              onChangeText={setNewCardText}
              placeholder="Card name"
              placeholderTextColor="#b0b0b0"
              style={{
                backgroundColor: '#23232a',
                color: '#fff',
                borderRadius: 10,
                borderWidth: 0,
                padding: 12,
                marginBottom: 0,
                fontSize: 16,
                borderBottomWidth: 2,
                borderBottomColor: '#2196f3',
              }}
              autoFocus
            />
          </View>
        )}
        
        {column?.pagination?.current_page < column?.pagination?.last_page &&
          (loading ? (
            <ActivityIndicator size={20} color={'#fff'} />
          ) : (
            <Text
              style={{
                color: '#fff',
                paddingHorizontal: 15,
                paddingVertical: 10,
              }}
              onPress={() => handleLoadMore(column)}>
              Load More
            </Text>
          ))}
        {!disableAddCard && (
          <TouchableOpacity
            style={{
              padding: 5,
            }}
            activeOpacity={0.8}
            onPress={() => {
              setAddCardColumnId(column.id);
              setNewCardText('');
            }}>
            <Text style={{ color: '#fff' }}>+ Add card</Text>
          </TouchableOpacity>
        )}
        {columnOptionsId === column.id && (
          <View
            style={[
              styles.optionsDropdown,
              {
                backgroundColor: currentStyles.backgroundColor,
                borderColor: currentStyles.textColor,
              },
            ]}>
            {columnFilter.map((elem, index) => (
              <Text
                key={index}
                style={[
                  styles.optionItems,
                  {
                    backgroundColor:
                      activeFilterData.filter === elem.filter
                        ? currentStyles.textColor
                        : currentStyles.backgroundColor,
                    color:
                      activeFilterData.filter === elem.filter
                        ? currentStyles.backgroundColor
                        : currentStyles.textColor,
                    borderBottomColor: currentStyles.textColor,
                  },
                ]}
                onPress={() => activateFilter(elem, column.id, 1)}>
                {elem.filter}
              </Text>
            ))}

            <Text
              style={[
                styles.optionItems,
                {
                  color: currentStyles.textColor,
                  borderBottomColor: currentStyles.textColor,
                },
              ]}
              onPress={() => handleEditBtn(column)}>
              Edit
            </Text>
            <Text
              style={[
                styles.optionItems,
                {
                  color: 'red',
                  borderBottomColor: currentStyles.textColor,
                },
              ]}
              onPress={() => handleDltBtn(column)}>
              Delete
            </Text>
          </View>
        )}
      </Animated.View>
    );
  }

  function onOpen(item) {
    console.log('Opened!', item);
  }

  async function onDragEnd(srcColumnId, destColumnId, item) {
    // console.log(item.row().position);
    // console.log(item.index());
    // console.log(item.id());
    if (srcColumnId === destColumnId && item.row().position === item.index()) {
      return;
    }

    const data = {
      from_column_id: srcColumnId,
      to_column_id: destColumnId,
      from_position: item.row().position,
      to_position: item.index(),
      board_id: boardDetails.id,
      ticket_id: item.id(),
    };
    try {
      const res = await dispatch(moveTicket(data)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Ticket moved successfully',
      });
      // getBoardDetails();
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Error moving ticket',
      });
      console.log('err', err);
    }
    console.log(
      `Dragged item ${item.id()} from column ${srcColumnId} to column ${destColumnId}, `,
    );
  }
  const [show, setShow] = useState(false);
  const [zoomedIn, setZoomedIn] = useState(false);
  const [webview, setWebview] = useState(false);
  const Filteritems = [
    { label: 'C', value: 1 },
    { label: 'D', value: 2 },
    { label: 'G', value: 3 },
    { label: 'R', value: 4 },
    { label: 'L', value: 5 },
    { label: 'J', value: 6 },
  ];

  const [salesman, setSalesman] = useState('');
  const [contractor, setContractor] = useState('');
  const [address, setAddress] = useState('');
  const [estimator, setEstimator] = useState();
  const [city, setCity] = useState('');
  const [gatecode, setGatecode] = useState('');
  const [hoinfo, setHoinfo] = useState('');
  const [scope, setScope] = useState('');
  const [comments, setComments] = useState('');
  const [timeline, setTimeline] = useState('');
  const [projectManager, setProjectManager] = useState('');
  const [measuredDate, setMeasuredDate] = useState();
  const [date, setDate] = useState(new Date());
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [createTicketEnable, setCreateTicketEnabled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showDatepicker, setShowDatePicker] = useState(false);
  const [columnId, setColumnId] = useState();
  const [columns, setColumns] = useState(boardDetails?.columns);
  const [generateModal, setGenerateModal] = useState(false);
  const [columnModal, setColumnModal] = useState(false);
  const [bouncieLink, setBouncieLink] = useState();
  const [columnName, setColumnName] = useState('');
  const [debounceTimer, setDebounceTimer] = useState(null);
  const [archive, setArchive] = useState(false);
  const [vettedData, setVettedData] = useState({ modalValue: false });
  const [niceJobData, setNiceJobData] = useState({ modalValue: false });
  const handleMembers = () => {
    setShowDropdown(true);
  };
  const handleColumns = () => {
    setColumnModal(true);
  };
  const handleSelect = selectedItem => {
    setSelectedMembers(selectedItem.map(elem => elem.id));
  };
  const selectEstimator = item => {
    setEstimator(item.label);
  };
  const createTicket = async () => {
    if (
      !estimator ||
      !contractor ||
      !address ||
      !city ||
      !gatecode ||
      !hoinfo ||
      !scope ||
      !dates['measuredDate'] ||
      !projectManager ||
      !timeline ||
      !comments
    ) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'All fields are required to create the ticket',
      });
      setCreateTicketEnabled(false);

      return;
    }

    const data = {
      board_id: boardDetails.id,
      column_id: columnId,
      estimator,
      contracter: contractor,
      address,
      city,
      gate_code: gatecode,
      ho_info: hoinfo,
      scope,
      measure_date: dates['measuredDate'],
      project_manager: projectManager,
      timeline,
      comments,
    };

    try {
      const res = await dispatch(createBoardTicket(data)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Success ',
        text2: res?.message,
      });
      setCreateTicketEnabled(false);
      getBoardDetails();
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message,
      });
      console.log('err', err);
    }
  };

  function filterTickets(searchTerm) {
    const filteredResults = boardDetails.columns.map(column => {
      // Filter tickets in the column based on searchTerm
      const filteredTickets = column.ticket.filter(ticket =>
        ticket.ticket_no.toLowerCase().includes(searchTerm.toLowerCase()),
      );

      return {
        ...column,
        ticket: filteredTickets, // Return the filtered tickets
      };
    });

    return filteredResults;
  }

  const handleSearch = searchQuery => {
    if (debounceTimer) {
      clearTimeout(debounceTimer); // Clear the previous timeout
    }

    const newTimer = setTimeout(() => {
      const columns = filterTickets(searchQuery);

      rowRepository.updateData(columns);
      setColumns(columns);
    }, 800); // Delay in milliseconds
    setDebounceTimer(newTimer);
  };

  const disableAddCard =
    boardDetails?.name?.toLowerCase() === 'google responses' ||
    boardDetails?.name?.toLowerCase() === 'website response';
  const addMembers = async () => {
    try {
      const data = { board_id: boardDetails.id, members: selectedMembers };
      const result = await dispatch(addMembersToBoard(data));
      Toast.show({
        type: 'success',
        text1: 'Members added',
        text2: 'members added successfully',
      });
      setShowDropdown(false);
      getBoardDetails();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'An error occured while adding members',
      });
      setShowDropdown(false);
      console.log(err);
    }
  };
  const addColumns = async () => {
    try {
      const data = { board_id: boardDetails.id, column_name: columnName, };
      const result = await dispatch(addColumnsToBoard(data));
      setColumnName('');
      setColumnModal(false);
      getBoardDetails();
      Toast.show({
        type: 'success',
        text1: 'Column added',
        text2: 'Column added successfully',
      });
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'An error occured while adding columns',
      });
      setColumnModal(false);

      console.log(err);
    }
  };
  
  const editColumnName = async () => {
    try {
      const data = {
        column_name: editedColumnData.name,
        id: editedColumnData.id,
        color: selectedColor,
      };

      const res = await dispatch(updateColumnName(data)).unwrap();

      setEditColumnVisible(false);
      Toast.show({
        type: 'success',
        text1: 'Updated',
        text2: res.message,
      });
      getBoardDetails();
      setColumnName('');
      setColumnModal(false);
      getBoardDetails();
      console.log('send color', res)
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'An error occured while updating',
      });
      console.log(err);
    }
  };

  const getBoardDetails = async () => {
    try {
      await dispatch(
        fetchBoardDetails({
          id: board.id,
          signal: abortControllerRef?.current?.signal,
        }),
      ).unwrap();
    } catch (err) {
      console.log('err', err);
    }
  };
  useEffect(() => {
    getBoardDetails();
    getFields();
    getAllTemplate();
    getAllCustomFields();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);
  const handleZoomIn = useCallback(() => {
    itemWidth.value = withTiming(Math.round(width - 35), {
      duration: 350,
      easing: Easing.linear,
    });
    setZoomedIn(true);
  });

  const handleZoomOut = useCallback(() => {
    itemWidth.value = withTiming(Math.round(width * 0.6), {
      duration: 350,
      easing: Easing.linear,
    });
    setZoomedIn(false);
    // if (itemIndex === boardDetails?.columns.length - 1) {
    //   flatlistRef.current.scrollToIndex({
    //     index: itemIndex,
    //   });
    // }
  });
  const handleAddCard = item => {
    setColumnId(item.id);
    setCreateTicketEnabled(true);
  };

  const goback = () => {
    // getfun();
    navigation.goBack();
    dispatch(resetBoardDetails());
  };
  const goback1 = () => {
    setShow(false);
    dispatch(resetTicketDetails());
  };
  const handleRiver = ticket => {
    // console.log('hello');
    navigation.navigate('TicketDetails', {
      isDarkMode,
      selectedTicket: ticket,
    });
    setShow(!show);
  };

  const handleBouncie = (elem) => {
    setBouncieLink(elem);
    setWebview(true);
  };
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };

  const currentStyles = isDarkMode ? darkModeStyles : lightModeStyles;
  const labelOptions = ['Members 1', 'Members 2', 'Members 3', 'Member 4'];
  const [selectedLabels, setSelectedLabels] = useState(null);

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(false);

    setDate(currentDate);
    setMeasuredDate(currentDate.toLocaleDateString('en-US'));
  };
  // const handleLoadMore = async item => {
  //   const data = {
  //     column_id: item.id,
  //     board_id: boardDetails.id,
  //     page: item.pagination.current_page + 1,
  //   };
  //   try {
  //     const res = await dispatch(loadMoreTicket(data)).unwrap();
  //   } catch (err) {
  //     console.log(err);
  //   }
  // };
  const handleLoadMore = async item => {
    const data = {
      column_id: item.id,
      board_id: boardDetails.id,
      page: item.pagination.current_page + 1,
    };
    console.log(data);

    try {
      if (activeFilterData.filter) {
        // If a filter is applied, fetch filtered data
        const filterData = {
          columnId: item.id,
          paginationPage: item.pagination.current_page + 1,
          board_id: boardDetails.id,
          column_name: activeFilterData.column_name,
          order_by: activeFilterData.order_by,
        };
        console.log('loadmore data', filterData);
        const res = await dispatch(getTicketColumns(filterData)).unwrap();
      } else {
        // If no filter, fetch normal paginated data
        const res = await dispatch(loadMoreTicket(data)).unwrap();
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleGenerateReport = () => {
    if (selectedIdsForCheckbox.length <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Required',
        text2: 'Please select atleast one column to generate report',
      });
      return;
    } else {
      setGenerateModal(true);
    }
  };
  return (
    <>
      {webview ? (
        <View style={{ flex: 1 }}>
          <View
            style={[
              styles.webviewRoot,
              {
                backgroundColor: currentStyles.backgroundColor,
              },
            ]}>
            <TouchableOpacity
              onPress={() => setWebview(false)}
              style={{ padding: 5 }}>
              <Image
                source={require('../assets/arrow_back.png')}
                style={[
                  styles.nav,
                  {
                    tintColor: darkMode ? '#fff' : '#000',
                  },
                ]}
              />
            </TouchableOpacity>
            <Text
              style={{
                textAlign: 'center',
                fontSize: 18,
                right: 10,
                color: currentStyles.textColor,
              }}>
              Location 
            </Text>
            <View />
          </View>
          {(() => {
            const url = `https://rcgtracker.com/track-location/${bouncieLink.imei}?appointment=${bouncieLink.appointment_id}&vin=${bouncieLink.vin}`;

            console.log('WebView URL:', url);
            return (
              <WebView
                source={{
                  uri: url,
                }}
              />
            );
          })()}
        </View>
      ) : (
        <View style={{ backgroundColor: currentStyles.backgroundColor, flex: 1 }}>
    
          {addCardColumnId !== null ? (
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: currentStyles.backgroundColor,
              paddingTop: Platform.OS === 'ios' ? 50 : 20,
              paddingHorizontal: 16,
              paddingBottom: 12,
            }}>
              <TouchableOpacity onPress={() => { setAddCardColumnId(null); setNewCardText(''); }}>
                <Text style={{ color: currentStyles.textColor, fontSize: 28, fontWeight: 'bold' }}>×</Text>
              </TouchableOpacity>
              <Text style={{ color: currentStyles.textColor, fontSize: 20, fontWeight: '500' }}>Add card...</Text>
              <TouchableOpacity
                onPress={async () => {
                  if (!newCardText.trim()) {
                    Toast.show({
                      type: 'error',
                      text1: 'Required',
                      text2: 'Card name is required',
                    });
                    return;
                  }
                  // console.log(boardDetails, addCardColumnId)
                  if (!board || !board.id || !addCardColumnId) {
                    Toast.show({
                      type: 'error',
                      text1: 'Error',
                      text2: 'Board or column not selected. Please try again.',
                    });
                    return;
                  }
                  setAddCardLoading(true);
                  try {
                    await dispatch(createBoardTicket({
                      column_id: addCardColumnId,
                      board_id: board.id,
                      ticket_name: newCardText.trim(),
                    })).unwrap();
                    Toast.show({
                      type: 'success',
                      text1: 'Success',
                      text2: 'Ticket created successfully.',
                    });
                    setAddCardColumnId(null);
                    setNewCardText('');
                    await getBoardDetails(); // Ensure board/column data is refreshed after ticket creation
                  } catch (err) {
                    console.log(err)
                    Toast.show({
                      type: 'error',
                      text1: 'Failed',
                      text2: err?.response?.data?.message || 'Error creating ticket',
                    });
                  } finally {
                    setAddCardLoading(false);
                  }
                }}
              >
                {addCardLoading ? (
                  <ActivityIndicator size="small" color={currentStyles.textColor} />
                ) : (
                  <Text style={{ color: currentStyles.textColor, fontSize: 22, fontWeight: 'bold' }}>✓</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <Navbar
              gobak={goback}
              hideLogo
              rowRepository={rowRepository}
              iconStyle={{ width: 21, height: 21 }}
              showBack={true}
              title={boardDetails?.name}
              detail
              showSettings
              showSearch
              handleSetting={() => setSettingModal(true)}
              handleOnChangeSearch={handleSearch}
              setBoardBackgroundColor={setBoardBackgroundColor}
            />
          )}
          <View
            style={[
              styles.container,
              { backgroundColor: boardBackgroundColor || '#fff' }
            ]}>
            <View style={styles.CardContainer}>
              <Board
                style={[styles.board]}
                rowRepository={rowRepository}
                renderRow={renderRow}
                zoomedIn={zoomedIn}
                contentContainerStyle={{ gap: zoomedIn ? 15 : 5 }}
                handleZoomOut={handleZoomOut}
                handleZoomIn={handleZoomIn}
                renderColumnWrapper={renderColumnWrapper}
                open={handleRiver}
                onDragEnd={onDragEnd}
              />
            </View>

            <Toast />
          </View>

          {/* Add New Members  */}

          {/* Add New Columns */}

          {/*Edit Column Name*/}

          {editColumnVisible && (
            <Pressable
              activeOpacity={1}
              onPress={() => setEditColumnVisible(false)}
              style={styles.eventRoot}>
              <Pressable
                style={[
                  styles.modalContent,
                  { backgroundColor: currentStyles.backgroundColor },
                ]}>
                <Text
                  style={[
                    styles.profilePopupText,
                    { color: currentStyles.textColor },
                  ]}>
                  Edit Column Name
                </Text>
                <TextInput
                  placeholder="Enter column name"
                  value={editedColumnData.name}
                  onChangeText={val =>
                    setEditedColumnData(prev => {
                      return { ...prev, name: val };
                    })
                  }
                  placeholderTextColor={currentStyles.textColor}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 2,
                    borderWidth: 1,
                    borderRadius: 5,
                    borderColor: currentStyles.textColor,
                    color: currentStyles.textColor,
                  }}
                />
                <View style={styles.ColorPicker}>
                  <ColorPicker
                    thumbSize={40}
                    sliderSize={40}
                    noSnap={true}
                    row={false}
                    wheelLodingIndicator={<ActivityIndicator size={40} />}
                    sliderLodingIndicator={<ActivityIndicator size={20} />}
                    useNativeDriver={false}
                    useNativeLayout={false}
                    color={selectedColor}
                    onColorChange={setSelectedColor}
                  />
                </View>
                <View
                  style={{
                    width: '100%',
                    alignItems: 'flex-end',
                  }}>
                  <TouchableOpacity
                    style={styles.createBtn}
                    onPress={editColumnName}>
                    <Text style={{ color: '#fff', fontSize: 14 }}>Update</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Pressable>
          )}
          {/* Create new Ticker */}
          <Modal
            visible={createTicketEnable}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setCreateTicketEnabled(false)}>
            <View style={styles.modalContainer} activeOpacity={1}>
              <TouchableWithoutFeedback
                onPress={() => setCreateTicketEnabled(false)}>
                <View style={styles.background} />
              </TouchableWithoutFeedback>
              <View
                style={[
                  {
                    height: '80%',
                    width: '90%',
                    padding: 15,
                    borderRadius: 10,
                    backgroundColor: currentStyles.backgroundColor,
                    borderColor: currentStyles.textColor,
                  },
                ]}
                activeOpacity={1}>
                <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
                  <Text
                    style={[
                      styles.modalTitle,
                      { color: currentStyles.textColor },
                    ]}>
                    Create New Ticket
                  </Text>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Contractor :
                    </Text>

                    <TextInput
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      value={contractor}
                      onChangeText={setContractor}
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Estimator :
                    </Text>

                    <CustomDropdown
                      darkMode={darkMode}
                      fontSize={13}
                      padding={6}
                      data={Filteritems}
                      onSelect={selectEstimator}
                      dropdownListStyle={{
                        position: 'static',
                        borderWidth: 1,
                        borderColor: '#ccc',
                        borderRadius: 5,
                        marginTop: 5,
                        color: currentStyles.textColor,
                        maxHeight: 150,
                        // width: 170,
                        width: '100%',
                      }}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Salesman :
                    </Text>
                    <TextInput
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      value={salesman}
                      onChangeText={setSalesman}
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Address :
                    </Text>
                    <TextInput
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      value={address}
                      onChangeText={setAddress}
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      City :
                    </Text>
                    <TextInput
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      value={city}
                      onChangeText={setCity}
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Gate Code :
                    </Text>
                    <TextInput
                      value={gatecode}
                      onChangeText={setGatecode}
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      HO Info :
                    </Text>
                    <TextInput
                      value={hoinfo}
                      onChangeText={setHoinfo}
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Scope of Work :
                    </Text>
                    <TextInput
                      value={scope}
                      onChangeText={setScope}
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Project Manager :
                    </Text>
                    <TextInput
                      value={projectManager}
                      onChangeText={setProjectManager}
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Comments :
                    </Text>
                    <TextInput
                      value={comments}
                      onChangeText={setComments}
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Measured Date :
                    </Text>
                    <TouchableOpacity
                      style={styles.DateTimePicker}
                      onPress={() => activateDatePicker('measuredDate')}>
                      <TextInput
                        value={dates['measuredDate']?.toLocaleDateString(
                          'en-US',
                        )}
                        placeholder="Select Date"
                        placeholderTextColor={currentStyles.textColor}
                        editable={false}
                        style={{
                          color: currentStyles.textColor,
                          fontWeight: 300,
                          padding: 0,
                          width: '90%',
                        }}
                      />
                      {dates['measuredDate'] ? (
                        <Pressable
                          onPress={() =>
                            setDates(prevDates => ({
                              ...prevDates,
                              ['measuredDate']: null,
                            }))
                          }>
                          <Image
                            source={require('../assets/cancel.png')}
                            style={[
                              styles.contactimg,
                              { tintColor: darkMode ? '#fff' : '#000' },
                            ]}
                          />
                        </Pressable>
                      ) : (
                        <Image
                          source={require('../assets/Calendar.png')}
                          style={[
                            styles.contactimg,
                            { tintColor: darkMode ? '#fff' : '#000' },
                          ]}
                        />
                      )}
                    </TouchableOpacity>
                  </View>
                  <View style={{ marginTop: 15 }}>
                    <Text
                      style={[styles.label, { color: currentStyles.textColor }]}>
                      Timeline :
                    </Text>
                    <TextInput
                      value={timeline}
                      onChangeText={setTimeline}
                      style={[styles.input, { color: currentStyles.textColor }]}
                      placeholder=""
                      placeholderTextColor={currentStyles.textColor}
                    />
                  </View>
                </KeyboardAwareScrollView>
                <View style={styles.modalBtnContainer}>
                  <TouchableOpacity
                    style={styles.modalBtn}
                    onPress={createTicket}>
                    <Text style={{ color: '#fff', fontSize: 13 }}>Submit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalBtn}
                    onPress={() => setCreateTicketEnabled(false)}>
                    <Text style={{ color: '#fff', fontSize: 13 }}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            {showDatepicker && (
              <DatePicker
                dates={dates}
                mode={'date'}
                activeDateField={activeDateField}
                setShowDatePicker={setShowDatePicker}
                setDates={setDates}
              />
            )}
          </Modal>

          {vettedData.modalValue && (
            <ConfirmationModal
              loading={loading}
              onClose={() => setVettedData({ ...vettedData, modalValue: false })}
              onConfirm={vettedTogle}
              toggleValue={vettedData.toggleValue}
              text={`Are you sure you want to turn vetted toggle ${vettedData.toggleValue ? 'on' : 'off'
                }`}
              isDarkMode={darkMode}
            />
          )}
          {niceJobData.modalValue && (
            <ConfirmationModal
              loading={loading}
              onClose={() => setNiceJobData({ ...vettedData, modalValue: false })}
              onConfirm={niceJobToggle}
              toggleValue={niceJobData.toggleValue}
              text={`Are you sure you want to send nice job request`}
              isDarkMode={darkMode}
            />
          )}

          {dltColumn?.visible && (
            <ConfirmationModal
              loading={loading}
              onClose={() => setDltColumn({ ...dltColumn, visible: false })}
              onConfirm={onDltColumn}
              text={`Are you sure you want to delete this column`}
              isDarkMode={darkMode}
            />
          )}
          {dltTicket?.visible && (
            <ConfirmationModal
              loading={loading}
              onClose={() => setDltTicket({ ...dltTicket, visible: false })}
              onConfirm={onDltTicket}
              text={`Are you sure you want to delete this ticket`}
              isDarkMode={darkMode}
            />
          )}
          <Modal
            visible={settingModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setSettingModal(false)}>
            <View
              style={[
                styles.settingModal,
                { backgroundColor: currentStyles.backgroundColor },
              ]}>
              <View style={styles.settingModalHeader}>
                <Pressable onPress={() => setSettingModal(false)}>
                  <Image
                    source={require('../assets/cancel.png')}
                    style={[
                      styles.crossIcon,
                      { tintColor: currentStyles.textColor },
                    ]}
                  />
                </Pressable>

                <Text
                  style={[
                    styles.settingModalText,
                    { color: currentStyles.textColor },
                  ]}>
                  Board Menu
                </Text>
              </View>
              {/* <View style={styles.FirstSection}>
                <Text
                  style={[
                    styles.ColumnBarText,
                    {fontSize: 16, color: currentStyles.textColor},
                  ]}>
                  {boardDetails?.name}
                </Text>
              </View> */}
              {/* <TouchableOpacity onPress={() => {}} style={styles.Addfile}>
                <Text style={styles.AddfileText}>Generate Report</Text>
              </TouchableOpacity> */}
              <View style={{ paddingVertical: 30, gap: 15 }}>
                {boardDetails &&
                  userData?.role_permissions?.some(
                    (perm) => perm.toLowerCase() === 'Add/Archive Boards'.toLowerCase()
                  ) && (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}>
                      <Text
                        style={{
                          fontSize: 18,
                          color: currentStyles.textColor,
                        }}>
                        Archive
                      </Text>
                      <Switch
                        trackColor={{ false: '#767577', true: '#34C759' }}
                        ios_backgroundColor="#3e3e3e"
                        style={{
                          flexShrink: 1,
                          transform: [{ scale: 0.8 }],
                        }}
                        shouldRasterizeIOS={true}
                        value={boardDetails?.archive === 1 ? true : false}
                        onValueChange={() => setArchive(true)}
                      />
                    </View>
                  )}

                {userData?.role_permissions?.some(
                  (perm) => perm.toLowerCase() === 'Add Members'.toLowerCase()
                ) && (
                    <TouchableOpacity
                      style={[
                        styles.SecondBox,
                        { borderColor: darkMode ? '#fff' : 'grey' },
                      ]}
                      onPress={handleMembers}>
                      <Image
                        source={require('../assets/contact.png')}
                        style={[
                          styles.Iconcontact,
                          {
                            tintColor: isDarkMode ? '#fff' : '#000',
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.ColumnBarText,
                          { color: currentStyles.textColor },
                        ]}>
                        Add new Member
                      </Text>
                    </TouchableOpacity>
                  )}
                {userData?.role_permissions?.some(
                  (perm) => perm.toLowerCase() === 'Add/Archive Columns'.toLowerCase()
                ) && (
                    <>
                      <Pressable
                        style={[
                          styles.ThirddBox,
                          { borderColor: darkMode ? '#fff' : 'grey' },
                        ]}
                        onPress={handleColumns}>
                        <Image
                          source={require('../assets/contact.png')}
                          style={[
                            styles.Iconcontact,
                            {
                              tintColor: isDarkMode ? '#fff' : '#000',
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.ColumnBarText,
                            { color: currentStyles.textColor },
                          ]}>
                          Add New Column
                        </Text>
                      </Pressable>

                      {/* <View>
                        <Dropdown
                          padding={7}
                          data={boards}
                          selectedItems={selectedBoard}
                          toggleSelection={toggleSelection}
                          primaryColor={currentStyles.backgroundColor}
                          placeholder={'Switch to board'}
                          textColor={currentStyles.textColor}
                          title={'name'}
                          selectionKey={'id'}
                          fontSize={15}
                          borderWidth={0.5}
                          onDonePress={onDonePress}
                          borderColor={darkMode ? '#fff' : 'grey'}
                        />
                      </View> */}
                    </>
                  )}
                {userData?.role_permissions?.some(
                  (perm) => perm.toLowerCase() === 'Report Generation'.toLowerCase()
                ) &&
                  (
                    <TouchableOpacity
                      onPress={handleGenerateReport}
                      style={[
                        styles.Addfile,
                        {
                          backgroundColor: '#0171bd',
                          padding: 8,
                          alignItems: 'flex-start',
                        },
                      ]}>
                      <Text style={[styles.AddfileText, { fontSize: 14 }]}>
                        Generate Report
                      </Text>
                    </TouchableOpacity>
                  )}
              </View>
            </View>
            {archive && (
              <ConfirmationModal
                loading={loading}
                onClose={() => setArchive(false)}
                onConfirm={onArchive}
                text={`Are you sure you want to ${boardDetails?.archive ? 'un-archive' : 'archive'
                  } this board`}
                isDarkMode={darkMode}
              />
            )}
            <Modal
              visible={showDropdown}
              transparent={true}
              animationType="fade"
              style={{}}
              onRequestClose={() => setShowDropdown(false)}>
              <Pressable
                activeOpacity={1}
                onPress={() => setShowDropdown(false)}
                style={styles.modalContainer}>
                <Animated.View
                  style={[
                    styles.modalContent,
                    { backgroundColor: currentStyles.backgroundColor },
                  ]}>
                  <Text
                    style={[
                      styles.profilePopupText,
                      { color: currentStyles.textColor },
                    ]}>
                    Add New members
                  </Text>
                  <MultiSelectDropdown
                    darkMode={darkMode}
                    data={members}
                    alreadySelected={boardDetails?.members?.map(elem => {
                      return { ...elem?.user, label: elem?.user?.name };
                    })}
                    padding={5}
                    onSelect={handleSelect}
                    fontSize={13}
                  />
                  <View
                    style={{
                      width: '100%',
                      alignItems: 'flex-end',
                    }}>
                    <TouchableOpacity
                      style={styles.createBtn}
                      onPress={addMembers}>
                      <Text style={{ color: '#fff', fontSize: 14 }}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              </Pressable>
            </Modal>

            <Modal
              visible={columnModal}
              transparent={true}
              animationType="fade"
              style={{}}
              onRequestClose={() => setColumnModal(false)}>
              <Pressable
                activeOpacity={1}
                onPress={() => setColumnModal(false)}
                style={styles.modalContainer}>
                <Animated.View
                  style={[
                    styles.modalContent,
                    { backgroundColor: currentStyles.backgroundColor },
                  ]}>
                  <Text
                    style={[
                      styles.profilePopupText,
                      { color: currentStyles.textColor },
                    ]}>
                    Add New Column
                  </Text>
                  <TextInput
                    placeholder="Enter column name"
                    value={columnName}
                    onChangeText={setColumnName}
                    placeholderTextColor={currentStyles.textColor}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 2,
                      borderWidth: 1,
                      borderRadius: 5,
                      borderColor: currentStyles.textColor,
                      color: currentStyles.textColor,
                    }}
                  />

                  <View
                    style={{
                      width: '100%',
                      alignItems: 'flex-end',
                    }}>
                    <TouchableOpacity
                      style={styles.createBtn}
                      onPress={addColumns}>
                      <Text style={{ color: '#fff', fontSize: 14 }}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              </Pressable>
            </Modal>
            <Modal
              visible={generateModal}
              transparent={true}
              animationType="fade"
              style={{}}
              onRequestClose={() => setGenerateModal(false)}>
              <View style={styles.modalContainer}>
                <TouchableWithoutFeedback
                  onPress={() => setGenerateModal(false)}>
                  <View style={styles.background} />
                </TouchableWithoutFeedback>
                <View
                  style={[
                    styles.modalContent,
                    {
                      backgroundColor: currentStyles.backgroundColor,
                      maxHeight: '60%',
                    },
                  ]}>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <Text
                      style={[
                        styles.profilePopupText,
                        { color: currentStyles.textColor },
                      ]}>
                      Generate Report
                    </Text>
                    <Dropdown
                      padding={7}
                      data={reportTemplate}
                      selectedItems={selectedReportTemplate}
                      toggleSelection={toggleTemplateSelection}
                      primaryColor={currentStyles.backgroundColor}
                      placeholder={'Select Report Template'}
                      textColor={currentStyles.textColor}
                      title={'report_name'}
                      selectionKey={'id'}
                      fontSize={15}
                      borderWidth={0.5}
                      borderColor={darkMode ? '#fff' : 'grey'}
                    />
                    <Text
                      style={[
                        styles.profilePopupText,
                        {
                          color: currentStyles.textColor,
                          fontSize: 16,
                          marginTop: 10,
                        },
                      ]}>
                      Select Custom Fields:
                    </Text>
                    {customFields.map(elem => (
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <CheckBox
                          disabled={
                            selectedReportTemplate.length > 0 ? true : false
                          }
                          value={checkboxes[elem.column_name] || false}
                          onValueChange={newValue => {
                            setCheckBoxes(prev => ({
                              ...prev,
                              [elem.column_name]: newValue,
                            }));
                          }}
                          style={{
                            transform: [
                              { scale: Platform.OS === 'ios' ? 0.8 : 1 },
                            ],
                          }}
                          tintColors={{ true: '#fff', false: '#ccc' }}
                        />
                        <Text
                          style={[
                            styles.profilePopupText,
                            { color: currentStyles.textColor, fontSize: 14 },
                          ]}>
                          {elem.label}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>

                  <View
                    style={{
                      width: '100%',
                      alignItems: 'flex-end',
                    }}>
                    <TouchableOpacity
                      style={styles.createBtn}
                      onPress={generateReport}
                      disabled={generateLoader}>
                      {generateLoader ? (
                        <ActivityIndicator size={20} color={'#fff'} />
                      ) : (
                        <Text style={{ color: '#fff', fontSize: 14 }}>
                          Generate
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
            <Toast topOffset={60} />
          </Modal>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  ColorPicker: {
    height: 300,
    padding: 14,
    borderRadius: 6,
  },
  // Add your styles here...
  zoomContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  nav: {
    width: 20,
    height: 20,
    borderColor: '#000',
  },
  zoomImg: {
    width: 30,
    height: 30,
    marginHorizontal: 10,
  },
  zoomedContainer: {
    // transform: [{scale: 0.9}],
  },

  container: {
    backgroundColor: '#181D33',
    padding: 10,
    flex: 1,
  },

  ColumnBar: {
    // borderWidth: 1,
    // borderColor: '#ccc',
    // width: '100%',
    // padding: 4,
    // borderRadius: 6,
    // flexDirection: 'row',
    // alignItems: 'center',
    // justifyContent: 'flex-end',
    // gap: 6,
  },
  ColumnBarText: {
    color: '#fff',
    flexShrink: 1,
    textTransform: 'capitalize',
    fontSize: 14,
    fontWeight: '400',
  },
  IconBoard: {
    width: 12,
    height: 12,
  },
  Iconcontact: {
    width: 15,
    height: 12,
  },
  Icondots: {
    width: 25,
    height: 15,
  },
  SecondBox: {
    // width: 80,
    height: 35,
    borderWidth: 0.5,
    borderColor: '#ccc',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    padding: 5,
    borderRadius: 6,
  },
  SecondSection: {
    flexDirection: 'row',
    flexShrink: 1,
    alignItems: 'center',
    gap: 3,
  },
  FirstSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: 110,
  },
  ThirddBox: {
    // width: 70,
    alignItems: 'center',
    height: 35,
    borderWidth: 0.5,
    flexShrink: 1,
    flexDirection: 'row',
    gap: 4,
    padding: 5,
    borderRadius: 6,
  },
  CardContainer: {
    // backgroundColor: '#000D23',
    // height: 500,
    // width: '100%',
    flex: 1,
  },

  carouselContainer: {
    marginTop: 30,

    // paddingHorizontal: 10,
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
  image: {
    width: '100%',
    alignSelf: 'center',
    height: 80,
    borderRadius: 10,
  },
  title: {
    color: '#000',
    fontSize: 9,
    width: '95%',
    lineHeight: 16,
    fontWeight: 'bold',
  },

  textDone: {
    color: '#fff',
    fontSize: 14,
  },
  textDate: {
    color: '#000',
    fontSize: 9,
  },
  Icontime: {
    width: 15,
    height: 15,
  },
  columnBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  searchBox: {
    borderWidth: 1,
    marginVertical: 8,
    height: 30,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  searchInput: { paddingVertical: 2, paddingRight: 10, paddingLeft: 2 },
  columnBottomArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginTop: 1,
  },
  zoomContainer: {
    backgroundColor: '#000',
    width: 60,
    padding: 10,
    borderRadius: 8,
    position: 'absolute',
    right: 30,
    bottom: 30,
    // height:90
  },
  zoomImg: {
    width: 35,
    height: 35,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: width * 0.9,
    padding: width * 0.04,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fff',
  },
  NotificationmodalContent: {
    width: '90%',
    // padding: 20,
    backgroundColor: '#181D33',
    borderRadius: 10,
    marginTop: 50,
    marginRight: 20,
    borderWidth: 1,
    borderColor: '#fff',
  },

  profilePopupText: {
    color: '#fff',
    fontSize: 18,
    marginBottom: height * 0.01,
    textTransform: 'capitalize',
  },
  profilePopupP: {
    color: '#fff',
    fontSize: 14,
  },
  Notificationimg: {
    width: 41,
    height: 41,
  },
  NotificationPopupP: {
    color: '#fff',
    fontSize: 10,
  },
  createBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 40,
    paddingHorizontal: 15,
    paddingVertical: 5,
    marginTop: 15,
    alignItems: 'center',
    backgroundColor: '#29314B',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    // marginTop: 12,
    marginBottom: 5,
    fontWeight: '600',
  },
  label: {
    color: '#fff',
    fontSize: 14,
    // marginTop: 12,
    marginBottom: 5,
    fontWeight: '300',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 0,
    paddingHorizontal: 5,
    // marginBottom: 10,
    color: '#fff',
    height: 28,
    borderRadius: 6,
    fontWeight: '300',
  },
  DateTimePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    color: '#fff',
    borderColor: '#ccc',
    // marginTop: 12,
    borderRadius: 6,

    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  contactimg: {
    width: 16,
    height: 16,
    marginRight: 10,
  },
  modalBtnContainer: {
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
    width: '100%',
    borderColor: '#fff',
    marginTop: 20,
  },
  modalBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#29314B',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  ticketContainer: {
    borderWidth: 1,
    width: width * 0.8,
    maxHeight: height * 0.8,
    borderRadius: 10,
    padding: width * 0.05,
  },
  board: {
    flex: 1,
  },
  column: {
    // width: 250,
    // marginRight: 10,
    padding: 10,
    borderRadius: 5,
  },
  columnHeader: {
    fontSize: 15,
    color: '#fff',
    flexShrink: 1,
    paddingHorizontal: 5,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: 'white',
    borderRadius: 5,
  },
  vettedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    // position: 'absolute',
    // right: 0,
    // top: 1,
  },
  AddFileContainer: {
    width: '100%',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    // padding: 10,
    // gap: 10,
  },
  Addfile: {
    // backgroundColor: '#0171bd',
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
    borderRadius: 5,
  },
  AddfileText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
  vettedModal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  webviewRoot: {
    paddingVertical: 20,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? height * 0.07 : height * 0.01,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  optionItems: {
    borderBottomWidth: 1,
    paddingHorizontal: 5,
    fontSize: 12,
    paddingVertical: 4,
  },
  optionsDropdown: {
    position: 'absolute',
    right: 0,
    top: 40,
    width: 120,
    borderRadius: 5,
    borderWidth: 1,
  },
  eventRoot: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  settingModal: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? height * 0.07 : height * 0.01,
    padding: 10,
  },
  settingModalHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingModalText: { fontSize: 18 },
  crossIcon: {
    width: 23,
    height: 23,
  },

  contentContainer: {
    padding: 10,
  },
  fieldsContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    display: 'flex',
    gap: 2,
  },
  fieldText: {
    width: 'auto',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 2,
    marginHorizontal: 1,
  },
  labelsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginVertical: 2,
  },
  labelChip: {
    padding: 3,
    borderRadius: 5,
  },
  labelText: {
    color: '#fff',
    fontSize: 10,
  },
  switchesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    fontSize: 10,
  },
  switch: {
    flexShrink: 1,
    transform: [{ scale: 0.6 }],
    right: 5,
  },
  bouncieText: {
    fontSize: 10,
  },
  bouncieLink: {
    fontSize: 14,
  },
  dateTextBlue: {
    color: '#0171BD',
  },
});
export default BoardsDetail;
