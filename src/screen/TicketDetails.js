import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  Pressable,
  Platform,
  Linking,
  ActivityIndicator,
  TouchableWithoutFeedback,
  FlatList,
} from 'react-native';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import ContactSelect from '../component/ContactSelect';
import LabelsComponent from '../component/LabelsComponent';
import AddLabels from '../component/AddLabels';
import { height, width } from '../../utils';
import Chat from '../component/Chat';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { downloadReport } from '../../utils';
import { pick, types } from '@react-native-documents/picker';
import FastImage from 'react-native-fast-image';
import { launchImageLibrary } from 'react-native-image-picker';
import Clipboard from '@react-native-clipboard/clipboard';
import {
  activateDrawing,
  deselectDrawing,
  addActivityOnTicket,
  assignTicketToMember,
  copyTicketToBoard,
  createAppointment,
  deleteDocument,
  emailSubmit,
  exportTemplate,
  fetchAllMembers,
  fetchAllSalesMembers,
  fetchAllVehicles,
  fetchArcsiteAttachments,
  fetchAttachmentDetails,
  fetchBoardDetails,
  fetchBoardLabels,
  fetchBouncieToken,
  fetchTicketDetails,
  generateTemplateLink,
  getAllFields,
  getAppointmentTypes,
  getCardFields,
  getCustomFields,
  getTicketColumnForCard,
  getTicketComments,
  getTicketEmails,
  moveTicketToBoard,
  replaceTicketImage,
  updateTicketData,
  getMessageResponse,
  fetchRooferContractors
} from '../redux/main/mainThunk';
import Toast from 'react-native-toast-message';
import { BASE_URL } from '../api/ApiServer';
import Dropdown from '../component/Dropdown';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import InvoiceModal from '../component/InvoiceModal';
import ViewInvoice from '../component/ViewInvoice';
import ConfirmationModal from '../component/ConfirmationModal';
import RadioBtn from '../component/RadioBtn';
import DatePicker from '../component/DatePicker';
import axios from 'axios';
import UploadProgressToast from '../component/ProgressBar';
import { resetTicketDetails } from '../redux/main/mainSlice';
import PaginatedImageGrid from '../component/PaginatedImageGrid';
import ImageCarousel from '../component/ImageCarousel';
import GoogleAutocomplete from '../component/GoogleAutocomplete';
import PDFViewer from '../component/PDFViewer';
import EditAttachmentModal from '../component/EditAttachmentModal';
import { debounce } from 'lodash';
// import PasteInput from '@mattermost/react-native-paste-input';

const TicketDetails = ({ route, navigation }) => {
  const { isDarkMode, selectedTicket } = route.params;
  const {
    boards,
    token,
    ticketDetails,
    userData,
    allMembers,
    allSalesMembers,
    loading: emailLoading,
    btnLoader,
    rooferContractors,
  } = useSelector(state => state.auth);
  const [selectedList, setSelectedList] = useState(
    boards?.find(elem => elem.id === selectedTicket.board_id),
  );
  const [selectedColumn, setSelectedColumn] = useState(
    selectedList?.columns?.find(elem => elem.id === selectedTicket.column_id),
  );
  // Add useEffect to watch rooferContractor changes

  console.log('ticketDetails data:', ticketDetails);
  
  // Extract lat and lng from ticketDetails and set in state
  useEffect(() => {
    if (ticketDetails) {
      console.log('Extracting lat/lng from ticketDetails:', ticketDetails.lat, ticketDetails.lng);
      console.log('Full ticketDetails object:', ticketDetails);
      setLatitude(ticketDetails.lat || '');
      setLongitude(ticketDetails.lng || '');
      console.log('Set latitude to:', ticketDetails.lat || '');
      console.log('Set longitude to:', ticketDetails.lng || '');
    }
  }, [ticketDetails]);
  
  const handleSalespersonSelect = (elem) => {
    console.log('🔍 Full elem object:', elem);
    console.log('🎯 Contractor Salesmen:', elem.salesman);
    console.log('📊 elem.salesman type:', typeof elem.salesman);
    console.log('📊 elem.salesman is array:', Array.isArray(elem.salesman));
    console.log('📊 elem.salesman length:', elem.salesman?.length);
    
    // Log all properties of elem to see what's available
    console.log('🔍 All elem properties:', Object.keys(elem));
    
    setRooferContractorsalesman(elem.salesman || []);
    setSalesperson([elem]);

    const vehicles = (elem.assigned_vehicles || []).map(vehicle => ({
      ...vehicle,
      label: vehicle.nick_name,
    }));

    setBouncieVehicles(vehicles);

    const defaultSelected = vehicles.filter(vehicle => vehicle.default_vehicle === 1);

    setSelectedBouncieItems(defaultSelected);
  };

  // Separate handlers for appointment modal to prevent triggering main form updates
  const handleAppointmentSalespersonSelect = (elem) => {
    console.log('🎯 Appointment Salesperson Selected:', elem);
    setAppointmentSalesPerson([elem]);

    let vehicles = [];
    
    // Try to get vehicles from salesperson's assigned vehicles
    if (elem.assigned_vehicles && elem.assigned_vehicles.length > 0) {
      vehicles = elem.assigned_vehicles.map(vehicle => ({
        ...vehicle,
        label: vehicle.nick_name,
      }));
      console.log('🚗 Appointment Vehicles from salesperson:', vehicles);
    } else {
      // Fallback to API vehicles if no assigned vehicles
      console.log('⚠️ No assigned vehicles found, using API vehicles');
      vehicles = bouncieVehicles || [];
    }

    setAppointmentBouncieVehicles(vehicles);

    const defaultSelected = vehicles.filter(vehicle => vehicle.default_vehicle === 1);
    console.log('✅ Default Selected Vehicles:', defaultSelected);

    setAppointmentBouncieItems(defaultSelected);
  };

  const handleSalespersonDropdownClick = async () => {
    console.log('🔄 Fetching sales members for appointment...');
    try {
      const result = await dispatch(fetchAllSalesMembers());
      if (result.payload && result.payload.data) {
        setAppointmentSalespersonList(result.payload.data);
        console.log('✅ Appointment sales members fetched successfully:', result.payload.data);
      }
    } catch (error) {
      console.error('❌ Error fetching sales members:', error);
    }
  };

  const handleAppointmentDateChange = (key, value) => {
    setAppointmentDates(prev => ({ ...prev, [key]: value }));
  };

  const toggleAppointmentBouncieSelection = item => {
    console.log('🚗 Appointment Vehicle Selected:', item);
    if (item && item.id) {
      setAppointmentBouncieItems([item]);
    } else {
      console.warn('⚠️ Invalid vehicle item:', item);
      Toast.show({
        type: 'error',
        text1: 'Invalid Vehicle',
        text2: 'Please select a valid vehicle',
      });
    }
  };

  const estimatorList = allMembers.filter(elem =>
    elem.roles.some(role => role.id == 2),
  );
  console.log('📊 Estimator List:', estimatorList);
  const rooferContractorList = rooferContractors;
  console.log('🏗️ rooferContractors from Redux:', rooferContractors);
  console.log('🏗️ rooferContractorList:', rooferContractorList);
  const goback = () => {
    // getfun();
    navigation.goBack();
    dispatch(resetTicketDetails());
  };
  const dateOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  };
  const [selectedLabels, setSelectedLabels] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [imageLoader, setImageLoader] = useState(false);
  const [activity, setActivity] = useState({});
  const [activityText, setActivityText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [secondModalVisible, setSecondModalVisible] = useState(false);
  const [MoveModal, setMoveModal] = useState(false);
  const [copyModal, setCopyModal] = useState(false);
  const [showSecondMovwModa, setShowSecondMovwModa] = useState(false);
  const [arsiteAttachments, setArsiteAttachments] = useState();
  const [attachmentDetails, setAttachmentDetails] = useState();
  const [arsiteModal, showArsiteModal] = useState(false);
  const [emailModal, showEmailModal] = useState(false);
  const [threadModal, showThreadModal] = useState(false);
  const [labels, setLabels] = useState([]);
  const [imageSelected, setImageSelected] = useState();
  const [ticketThread, setTicketThread] = useState([]);
  const [emailAttachments, setEmailAttachments] = useState([]);
  const [showThirdModal, setShowThirdModal] = useState(false);
  const [cc, setCc] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [signatureMessage, setSignatureMessage] = useState('');
  const [signature, setSignature] = useState();
  const [subject, setSubject] = useState('');
  const [selectedEmail, setSelectedEmail] = useState('');
  const [appointmentModal, showAppointmentModal] = useState(false);
  const [ticketNumber, setTickerNumber] = useState('');
  const [salesPerson, setSalesperson] = useState([]);
  const [rooferContractor, setRooferContractor] = useState([]);
  const [estimator, setEstimator] = useState([]);
  const [selectedBouncieItems, setSelectedBouncieItems] = useState([]);
  const [selectedBouncie, setSelectedBouncie] = useState([]);
  const [bouncieVehicles, setBouncieVehicles] = useState('');
  const [appointmentBouncieVehicles, setAppointmentBouncieVehicles] = useState([]);
  const [trip, setTrip] = useState('');
  const [van, setVan] = useState('');
  const [installer, setInstaller] = useState('');
  const [reason, setReason] = useState('');
  const toRef = useRef();
  const ccRef = useRef();
  const SliderRef = useRef(null);
  const [template, setTemplate] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState([]);
  const [showImageCarousel, setShowImageCarousel] = useState(false);
  const [images, setImages] = useState([]);
  const [showConversations, setShowConversation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exportLoader, setExportLoader] = useState(false);
  const [pdfLoader, setPdfLoader] = useState(false);
  const [imageSettingModal, setImageSettingModal] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [showViewInvoice, setShowViewInvoice] = useState(false);
  const [showArcsiteInvoice, setShowArcsiteInvoice] = useState(false);
  const [activeDateField, setActiveDateField] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customField, setCustomFields] = useState([]);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState('select'); // 'select' or 'deselect'
  const [textFields, setTextFields] = useState({});
  const [templateLink, setTemplateLink] = useState('');
  const [requiredFields, setRequiredFields] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('Uploading...');
  const abortControllerRef = useRef(new AbortController());
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [showDuplicateInvoice, setShowDuplicateInvoice] = useState(false);
  const [duplicateData, setDuplicateData] = useState(null);
  const [showPDF, setShowPDF] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [moveLoading, setMoveLoading] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedImage, setPastedImage] = useState(null);
  const [pastedFiles, setPastedFiles] = useState([]); // For PasteInput
  const [emailInput, setEmailInput] = useState('');
  const [emailList, setEmailList] = useState([]);
  const [toEmails, setToEmails] = useState([]);
  const [ccEmails, setCcEmails] = useState([]);
  const [ccInput, setCcInput] = useState('');
  const [draftEmailModal, setDraftEmailModal] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [showExportPDFModal, setShowExportPDFModal] = useState(false); // NEW STATE
  const [exportedPDFUrl, setExportedPDFUrl] = useState(''); // NEW STATE
  const [exportedPDFFileName, setExportedPDFFileName] = useState(''); // NEW STATE
  const [generatedFileUrl, setGeneratedFileUrl] = useState(''); // NEW STATE
  const [generatedFileName, setGeneratedFileName] = useState(''); // NEW STATE
  const [appointmentTypes, setAppointmentTypes] = useState([]);
  const [selectedAppointmentType, setSelectedAppointmentType] = useState([]);
  const [appointmentDates, setAppointmentDates] = useState({
    appointmentDate: null,
    startTime: null,
    endTime: null,
  });
  const [appointmentSalesPerson, setAppointmentSalesPerson] = useState([]);
  const [appointmentBouncieItems, setAppointmentBouncieItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editableAttachment, setEditableAttachment] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false); // <-- Add this state
  const [lastChangedField, setLastChangedField] = useState(null); // <-- Track last changed field 
  const [rooferContractorsalesman, setRooferContractorsalesman] = useState([]);
  const [appointmentSalespersonList, setAppointmentSalespersonList] = useState([]);

  const hasEditPermission = userData?.role_permissions?.some(
    perm => perm.toLowerCase() === 'ticket editing/deletion'
  );

  const salespersonList =
    rooferContractorsalesman.length > 0
      ? rooferContractorsalesman.map(s => ({
        ...s,
        label: s.name,
      }))
      : [];
    
  const appointmentSalespersonListFormatted =
    appointmentSalespersonList.length > 0
      ? appointmentSalespersonList.map(s => ({
        ...s,
        label: s.name,
      }))
      : [];
    
console.log('📋 Final salespersonList:', salespersonList);
console.log('📋 Appointment salespersonList:', appointmentSalespersonListFormatted);
console.log('📊 allSalesMembers data:', allSalesMembers);
console.log('📊 rooferContractorsalesman data:', rooferContractorsalesman);


  const handleDuplicate = item => {
    const duplicateData = {
      customerName: item.name,
      email: item.email,
      phoneNumber: item.phone_no || '',
      id: ticketDetails?.id,
      existingInvoiceData: {
        invoiceType: item.invoice_type,
        customerType: item.invoice_type2,
        paymentMethod: item.payment_method,
        discount: item.discount?.toString() || '0',
        markup: item.markup?.toString() || '0',
        tax: item.tax?.toString() || '0',
        products:
          item.ticket_invoice_data?.map(product => ({
            id: product.id.toString(),
            name: product.item_name,
            price: product.price,
            quantity: product.qty,
            total: product.total,
            product_id: product.id,
          })) || [],
      },
    };

    setDuplicateData(duplicateData);
    setShowDuplicateInvoice(true);
  };

  // Generic Dates
  const [dates, setDates] = useState({
    mainDate: null,
    removal_date: null,
    roof_install_date: null,
    measured_date: null,
    appointmentDate: null,
    startTime: null,
    endTime: null,
    copyDate: null,
  });


  const dateFields = [
    { key: 'mainDate', placeholder: 'Select Date', mode: 'date' },
    { key: 'removal_date', placeholder: 'Select Removal Date', mode: 'date' },
    {
      key: 'roof_install_date',
      placeholder: 'Select Install Date',
      mode: 'date',
    },
    { key: 'measured_date', placeholder: 'Select Measured Date', mode: 'date' },
    {
      key: 'appointmentDate',
      placeholder: 'Select appointment date',
      mode: 'date',
    },
    {
      key: 'startTime',
      placeholder: 'Select start time',
      mode: 'time',
    },
    {
      key: 'endTime',
      placeholder: 'Select end time',
      mode: 'time',
    },
    {
      key: 'copyDate',
      placeholder: 'Select date',
      mode: 'date',
    },
  ];
  const selectedAttachment = useRef();
  
  const activateDatePicker = field => {
    setActiveDateField(field);
    setShowDatePicker(true);
  };
  
  const handleTextChange = (key, value) => {
    console.log(key, value);
    setTextFields(prev => ({ ...prev, [key]: value }));
    setLastChangedField(key); // <-- Track which field changed
  };
  const [formData, setFormData] = useState([]);
  // const getFieldss = async () => {
  //   try {
  //     const [response1, response2, response3] = await Promise.all([
  //       dispatch(getCustomFields()).unwrap(),
  //       dispatch(getCardFields()).unwrap(),
  //       dispatch(getTicketColumnForCard()).unwrap(),
  //     ]);

  //     const api1Data = response1.data;
  //     const api2Data = response2.data;
  //     const api3Columns = response3.columns;
  //     const api3ColumnTypes = response3.columns_type;

  //     setCustomFields(api1Data);
  //     setRequiredFields(response2.required_fields);

  //     // Lookup maps
  //     const api1Map = api1Data.reduce((acc, item) => {
  //       acc[item.column_name] = {label: item.label, type: item.type};
  //       return acc;
  //     }, {});

  //     const api3TypeMap = api3ColumnTypes.reduce((acc, item) => {
  //       const key = item.name.toLowerCase().replace(/\s+/g, '_');
  //       acc[key] = item.type;
  //       return acc;
  //     }, {});

  //     // Final formatted fields
  //     const finalFields = api2Data.map(column_name => {
  //       let label = column_name;
  //       let type = 'text';

  //       if (api1Map[column_name]) {
  //         label = api1Map[column_name].label;
  //         type = api1Map[column_name].type;
  //       } else {
  //         const matchedLabel = api3Columns.find(
  //           col => col.toLowerCase().replace(/\s+/g, '_') === column_name,
  //         );
  //         if (matchedLabel) label = matchedLabel;

  //         if (api3TypeMap[column_name]) {
  //           type = api3TypeMap[column_name];
  //         }
  //       }

  //       return {
  //         column_name,
  //         label,
  //         type,
  //       };
  //     });

  //     setFormData(finalFields);
  //   } catch (error) {
  //     console.error('Error fetching data:', error);
  //   }
  // };

  const getFieldss = async () => {
    try {
      const { selectedFields, toggleFields, allFields } = await dispatch(
        getAllFields(),
      ).unwrap();

      // console.log('✅ Ticket details fetched successfully:', selectedFields, toggleFields, allFields);
      setFormData(selectedFields);

      setRequiredFields(
        selectedFields.filter(f => f.required).map(f => f.column_name),
      );

      setCustomFields(selectedFields.filter(f => f.is_custom));
    } catch (err) {
      console.error('Error fetching ticket fields:', err);
    }
  };

  const handleDateChange = (key, value) => {
    setDates(prev => ({ ...prev, [key]: value }));
    setLastChangedField(key); // <-- Track which date field changed
  };

  // Side Effects

  useEffect(() => {
    setSelectedColumn(
      selectedList?.columns?.find(
        elem => elem.id === selectedTicket.column_id,
      ) || null,
    );
  }, [selectedList]);

  useEffect(() => {
    ticketDetails?.attachments?.length > 0 &&
      setImages(
        ticketDetails?.attachments.filter(elem =>
          elem?.attachment_name?.toLowerCase().match(/\.(png|jpg|jpeg)$/),
        ),
      );
    ticketDetails?.ticket_name &&
      ticketDetails?.address &&
      setSubject(
        `River City Gutters - ${ticketDetails?.address} - ${ticketDetails?.ticket_name}`,
      );
    ticketDetails?.ticket_no && setTickerNumber(ticketDetails?.ticket_no);
            ticketDetails?.address && setLocation(ticketDetails?.address)
        ticketDetails?.city && setCity(ticketDetails?.city)
        ticketDetails?.lat && setLatitude(ticketDetails?.lat)
        ticketDetails?.lng && setLongitude(ticketDetails?.lng)
  }, [ticketDetails]);
  useEffect(() => {
    if (formData.length > 0 && ticketDetails) {
      console.log('formData', formData, ticketDetails);
      formData.forEach(field => {
        const match = customField?.find(
          custom => custom.column_name === field.column_name,
        );
        const source = match ? ticketDetails?.custom_fields : ticketDetails;
        if (field.type === 'text' || field.type === 'number') {
          if (source?.estimator) {
            console.log('🔍 Initializing estimator from ticketDetails:', source?.estimator);
            const foundEstimator = allMembers.find(elem => elem.id == source?.estimator);
            console.log('✅ Found estimator:', foundEstimator);
            setEstimator([foundEstimator]);
          }
          if (source?.salesman) {
            setSalesperson([
              allMembers.find(elem => elem.id == source?.salesman),
            ]);
          }
          if (source?.roofer__contractor) {
            setRooferContractor([
              rooferContractorList.find(elem => elem.id == source?.roofer__contractor),
            ]);
          }
          if (field.column_name === 'email') {
            const rawEmailValue = source?.[field.column_name];
            if (Array.isArray(rawEmailValue)) {
              setEmailList(rawEmailValue);
            } else if (typeof rawEmailValue === 'string') {
              const emails = rawEmailValue.split(',').map(e => e.trim()).filter(Boolean);
              setEmailList(emails);
            } else {
              setEmailList([]);
            }
          }
          textFields[field?.column_name] = source?.[field?.column_name] || '';
        } else if (field.type === 'date') {
          dates[field.column_name] = source?.[field.column_name]
            ? new Date(source[field.column_name])
            : null;
        }
      });
    }
  }, [ticketDetails, formData]);
  useEffect(() => {
    getTicketDetails();
    getArsiteAttachments();
    getAllMembers();
    getAllVehicles();
    getFieldss();
    dispatch(fetchRooferContractors());
  }, [userData]);

  // Auto-load roofer/contractor and salesman when page loads
  useEffect(() => {
    if (rooferContractors && rooferContractors.length > 0 && ticketDetails?.roofer__contractor) {
      console.log('🔄 Auto-loading roofer/contractor data...');
      
      // Find the roofer contractor from the ticket details
      const selectedContractor = rooferContractors.find(
        contractor => contractor.id == ticketDetails.roofer__contractor
      );
      
      if (selectedContractor) {
        console.log('✅ Found roofer contractor:', selectedContractor);
        setRooferContractor([selectedContractor]);
        
        // Auto-load salesman if available
        if (selectedContractor.salesman && selectedContractor.salesman.length > 0) {
          console.log('🔄 Auto-loading salesman data...');
          setRooferContractorsalesman(selectedContractor.salesman);
          
          // If there's a salesman in ticket details, select it
          if (ticketDetails.salesman) {
            const selectedSalesman = selectedContractor.salesman.find(
              salesman => salesman.id == ticketDetails.salesman
            );
            if (selectedSalesman) {
              console.log('✅ Auto-selecting salesman:', selectedSalesman);
              setSalesperson([selectedSalesman]);
            }
          }
        }
      }
    }
  }, [rooferContractors, ticketDetails]);

  useEffect(() => {
    getThreads();
  }, [threadModal]);
  useEffect(() => {
    getBoardLabels();
    getArsiteAttachments();
    getComments(1);
  }, [ticketDetails]);
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);
  // Api Calls() 
  const getThreads = async () => { 
    if (ticketDetails) {
      try {
        const res = await dispatch(getTicketEmails(ticketDetails.id)).unwrap();
        setTicketThread(res.data);
      } catch (err) {
        console.log(err);
      }
    }
  };

  const getAllVehicles = async () => {
    try {
      const res = await dispatch(fetchBouncieToken()).unwrap();
      if (res.access_token) {
        const result2 = await dispatch(
          fetchAllVehicles(res.access_token),
        ).unwrap();
        console.log("this is fetchAllVehicles", result2);
        console.log('🚗 API Vehicles Response:', result2?.data);
        if (result2?.data && Array.isArray(result2.data)) {
          setBouncieVehicles(result2.data);
        } else {
          console.warn('⚠️ Invalid vehicles data from API:', result2?.data);
          setBouncieVehicles([]);
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: 'Failed to fetch vehicles',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to fetch vehicles',
      });
      console.log('errr', err);
    }
  };
  const checklistOptions = [
    { name: 'CheckList Item 1', id: 1 },
    { name: 'CheckList Item 2', id: 2 },
    { name: 'CheckList Item 3', id: 3 },
  ];

  const AssignTOOptions = [
    { name: 'Assign To 1', id: 1 },
    { name: 'Assign To 2', id: 2 },
    { name: 'Assign To 3', id: 3 },
  ];
  const toggleBouncieSelection = item => {
    setSelectedBouncie([item]);
  };
  const toggleSelection = item => {
    setSalesperson([item]);
  };
  const toggleTemplate = item => {
    setSelectedTemplate([item]);
  };

  const getTicketDetails = async () => {
    try {
      const res = await dispatch(
        fetchTicketDetails(selectedTicket.id),
      ).unwrap();
      // setTicketDetails(res.data);
    } catch (err) {
      console.log('err', err);
    }
  };
  const getArsiteAttachments = async () => {
    if (ticketDetails.arcsite_id) {
      try {
        // '563774674720751'
        const res = await dispatch(
          fetchArcsiteAttachments(ticketDetails?.id),
        ).unwrap();
        setArsiteAttachments(res.data);
      } catch (err) {
        console.log('err', err);
      }
    }
  };
  const getAttachmentDetail = async elem => {
    try {
      const res = await dispatch(
        fetchAttachmentDetails(elem.drawing_id),
      ).unwrap();
      setAttachmentDetails(res.data);
      setTemplate(res.proposal_templates);
      showArsiteModal(true);
    } catch (err) {
      console.log('err', err);
    }
  };

  const getBoardLabels = async () => {
    console.log('heelo', selectedList, ticketDetails);
    const data = { board_id: selectedList.id, ticket_id: ticketDetails.id };
    try {
      const res = await dispatch(fetchBoardLabels(data)).unwrap();
      console.log(res);
      setLabels(res.data);
    } catch (err) {
      console.log('err', err);
    }
  };
  const onExport = async () => {
    if (selectedTemplate.length <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Please choose a template',
      });
      return;
    }
    console.log("selectedTemplate 123123123", selectedTemplate);
    const data = {
      template_id: selectedTemplate?.[0]?.id.toString(),
      template_name: selectedTemplate?.[0]?.name.toString(),
      drawing_id: attachmentDetails?.drawing_id?.toString(),
    };
    try {
      setExportLoader(true);
      const res = await dispatch(exportTemplate(data)).unwrap();
      console.log("res download 123", res);
      if (!res.data.url) {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: 'Failed to export template',
        });
        setExportLoader(false);
        return;
      }
      // Store the PDF URL and filename
      setExportedPDFUrl(res.data.url);
      setExportedPDFFileName(res.file_name);
      
      // Show success message with download option
      Toast.show({
        type: 'success',
        text1: 'Export Successful',
        text2: 'Tap to download PDF',
        visibilityTime: 3000,
        onPress: () => {
          // Download the PDF when toast is pressed
          onDownload(res.data.url, res.file_name);
        },
      });
      
      // Show modal with PDF preview
      setShowExportPDFModal(true);
      setExportLoader(false);
    } catch (err) {
      console.log('err', err);
      setExportLoader(false);
    }
  };

  const generateLink = async () => {
    setTemplateLink('');
   
    if (selectedTemplate.length <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Please choose a template',
      });
      return;
    }
    const data = {
      template_id: selectedTemplate?.[0]?.id,
      template_name: selectedTemplate?.[0]?.name,
      drawing_id: attachmentDetails.drawing_id,
    };
    try {
      const res = await dispatch(generateTemplateLink(data)).unwrap();
      console.log("res download 123", res);
      
      if (res?.data?.generate_url) {
        setTemplateLink(res.data.generate_url);
        
        // Store file URL and filename if available
        if (res.data.url) {
          setGeneratedFileUrl(res.data.url);
          setGeneratedFileName(res.file_name);
          
          Toast.show({
            type: 'success',
            text1: 'Link Generated',
            text2: 'Tap to download file',
            visibilityTime: 3000,
            onPress: () => {
              // Download the file when toast is pressed
              onDownload(res.data.url, res.file_name);
            },
          });
        } else {
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Link generated successfully',
          });
        }
      }
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to generate link',
      });
    }
  };

  const uploadEmailAttachments = async () => {
    const [pickedFile] = await pick({
      type: [types.allFiles],
      mode: 'open',
      keepLocalCopy: 'cachesDirectory',
    });
    if (pickedFile) {
      setEmailAttachments([...emailAttachments, pickedFile]);
    }
  };
  const uploadSignature = async () => {
    const [pickedFile] = await pick({
      type: [types.allFiles],
      mode: 'open',
      keepLocalCopy: 'cachesDirectory',
    });
    if (pickedFile) {
      setSignature(pickedFile.fileCopyUri);
    }
  };
  const clearSignature = () => {
    setSignature();
  };

  const showEmail = () => {
    setSignature(userData?.email_signature_file);
    setSignatureMessage(userData?.email_signature);
    showEmailModal(true);
  };
  const getBoardDetails = async () => {
    try {
      await dispatch(
        fetchBoardDetails({
          id: selectedTicket.board_id,
          signal: abortControllerRef?.current?.signal,
        }),
      ).unwrap();
    } catch (err) {
      console.log('err', err);
    }
  };
  const handlePress = list => {
    setSelectedList(list); // Toggle selection
  };
  const handleDocPick = async () => {
    const pickedFile = await pick({
      type: [types.allFiles],
      mode: 'open',
      allowMultiSelection: true,
      keepLocalCopy: 'cachesDirectory',
    });

    if (pickedFile) {
      const formData = new FormData();
      pickedFile.forEach(elem => {
        formData.append('attachments[]', {
          uri: Platform.OS === 'android' ? elem.uri : elem.uri.replace('file://', ''),
          type: elem.type,
          name: elem.name || 'uploaded_file',
        });
      });

      try {
        setLoading(true);
        const response = await axios.post(
          `${BASE_URL}/add-attachment/${ticketDetails.id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
            signal: abortControllerRef.current.signal,
            onUploadProgress: progressEvent => {
              const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              setUploadProgress(percent);
              if (percent === 100) setUploadMessage('Processing on server...');
            },
          }
        );
        setLoading(false);
        setUploadMessage('Uploading...');

        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Document has been uploaded',
        });
        getTicketDetails();
      } catch (error) {
        setLoading(false);
        console.log('Upload error:', error?.response?.data || error.message);
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: 'Failed to upload document',
        });
      }
    }
  };

  const handleImagePick = async () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        includeBase64: false,
        selectionLimit: 0,
      },
      async response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
        } else {
          console.log(response);
          const pickedFile = response.assets;
          if (pickedFile) {
            const formData = new FormData();
            pickedFile.map(elem => {
              formData.append('attachments[]', {
                uri: elem.uri,
                type: elem.type, // MIME type
                name: elem.fileName,
              });
            });
            try {
              setImageLoader(true);
              console.log(ticketDetails.id, formData);
              const response = await axios.post(
                `${BASE_URL}/add-attachment/${ticketDetails.id}`,
                formData,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                  },
                  // signal: abortControllerRef.current.signal,
                  onUploadProgress: progressEvent => {
                    const percent = Math.round(
                      (progressEvent.loaded * 100) / progressEvent.total,
                    );

                    if (percent === 100) {
                      setUploadMessage('Processing on server...');
                    }
                    setUploadProgress(percent);
                  },
                },
              );

              setImageLoader(false);
              setUploadMessage('Uploading...');

              Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Image has been uploaded',
              });
              getTicketDetails();
            } catch (error) {
              setImageLoader(false);
              console.log(error);
              Toast.show({
                type: 'error',
                text1: 'Failed',
                text2: 'Failed to upload image',
              });
            }
          }
        }
      },
    );
  };
  const onDelete = async id => {
    try {
      const response = await dispatch(deleteDocument(id)).unwrap();

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: response?.message,
      });
      getTicketDetails();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to delete document',
      });
    }
    setImageSettingModal(false);
  };
  const getAllMembers = async () => {
    try {
      const result = await dispatch(fetchAllMembers());
    } catch (err) {
      console.log(err);
    }
  };
  const getComments = async page => {
    if (ticketDetails?.id) {
      try {
        const result = await dispatch(
          getTicketComments({ id: ticketDetails?.id, page }),
        ).unwrap();
        if (Object.keys(activity).length === 0) {
          setActivity(result.data);
        } else if (page !== activity.current_page) {
          setActivity({
            ...activity,
            ...result.data,
            data: [...activity.data, ...result.data.data],
          });
        }
      } catch (err) {
        console.log(err);
      }
    }
  };
  const dispatch = useDispatch();
  const moveTicket = async () => {
    if (!selectedColumn) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Please select a column to move the ticket',
      });
      return;
    }
    setMoveLoading(true);
    const data = {
      ticket_id: selectedTicket.id,
      board_id: selectedList.id,
      column_id: selectedColumn.id,
      copy_trip_no: trip,
      copy_date: dates['copyDate'] || new Date(),
      copy_van_no: van,
      copy_lead_installer: installer,
      copy_reason: reason,
    };
    try {
      const response = copyModal
        ? await dispatch(copyTicketToBoard(data))
        : await dispatch(moveTicketToBoard(data));
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: response?.payload?.message,
      });
      await getBoardDetails();
      goback();
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Error moving board',
      });
    } finally {
      setMoveLoading(false);
    }
  };

  const showConversation = () => {
    setShowConversation(true);
  };
  const lightModeStyles = {
    backgroundColor: '#fff',
    textColor: '#000',
  };

  const darkModeStyles = {
    backgroundColor: '#181D33',
    textColor: '#fff',
  };
  const addActivity = async () => {
    try {
      const data = {
        user_id: userData?.id,
        board_ticket_id: ticketDetails?.id,
        comment: activityText,
      };
      const res = await dispatch(addActivityOnTicket(data)).unwrap();
      setActivity({
        ...activity,
        data: [
          {
            type: 'comment',
            user_name: userData?.name,
            comment: activityText,
            created_at: new Date().toDateString(),
          },
          ...activity.data,
        ],
      });
      setActivityText('');

      console.log(res);
    } catch (err) {
      console.log(err);
    }
  };
  const onSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Validate required fields
      if (!appointmentSalesPerson.length) {
        Toast.show({
          type: 'error',
          text1: 'Missing Salesperson',
          text2: 'Please select a salesperson',
        });
        setIsSubmitting(false);
        return;
      }

      if (!appointmentBouncieItems.length) {
        Toast.show({
          type: 'error',
          text1: 'Missing Vehicle',
          text2: 'Please select a vehicle',
        });
        setIsSubmitting(false);
        return;
      }

      if (!selectedAppointmentType.length) {
        Toast.show({
          type: 'error',
          text1: 'Missing Appointment Type',
          text2: 'Please select an appointment type',
        });
        setIsSubmitting(false);
        return;
      }

      console.log("appointmentBouncieItems", appointmentBouncieItems)
      console.log("Current latitude state:", latitude);
      console.log("Current longitude state:", longitude);
      const data = {
        appointmentName: '', // fill if you have this field
        appointmentDescription: '', // fill if you have this field
        date: appointmentDates['appointmentDate'] ? appointmentDates['appointmentDate'].toISOString().split('T')[0] : '',
        time: appointmentDates['startTime']
          ? appointmentDates['startTime']?.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
          })
          : '',
        end_time: appointmentDates['endTime']
          ? appointmentDates['endTime']?.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
          })
          : '',
        salesperson: appointmentSalesPerson[0]?.id || '',
        vin: appointmentBouncieItems[0]?.id || '',
        clientName: ticketDetails?.hO || ticketDetails?.contracter || '',
        address: ticketDetails?.address || location || '',
        ticketNumber,
        duration: 60,
        lat: latitude || '', // Use latitude from state
        lng: longitude || '', // Use longitude from state
        start_time: appointmentDates['startTime']
          ? appointmentDates['startTime']?.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
          })
          : '',
        salesman: appointmentSalesPerson[0]?.id || '',
        bouncie_car: appointmentBouncieItems[0]?.id || '',
        appointment_type: selectedAppointmentType[0]?.id || '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        custom_fields: {}, // fill if you have custom fields
      };
      console.log("Appointment data with lat/lng:", data);
      console.log("Latitude in data:", data.lat);
      console.log("Longitude in data:", data.lng);
      console.log("Selected vehicle ID:", data.bouncie_car);
      console.log("Selected salesperson ID:", data.salesman);
      console.log("Selected appointment type ID:", data.appointment_type);
      const res = await dispatch(createAppointment(data)).unwrap();
      await Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res?.message ? res.message : 'Successfully created appointment',
      });
      handleAppointModalClose();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: err?.message ? err.message : 'Failed to create appointment',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  const onEmailAttachDel = async index => {
    const newArray = [...emailAttachments];
    newArray.splice(index, 1);
    setEmailAttachments(newArray);
  };
  const onEmailSubmit = async () => {
    const regex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;

    console.log('Initial emailInput:', emailInput);
    console.log('Initial toEmails:', toEmails);

    if (emailInput.trim() !== '') {
      const trimmedEmail = emailInput.trim();
      console.log('Trimmed email:', trimmedEmail);

      if (regex.test(trimmedEmail) && !toEmails.includes(trimmedEmail)) {
        setToEmails(prev => {
          const updated = [...prev, trimmedEmail];
          console.log('Updated toEmails after add:', updated);
          return updated;
        });
        setEmailInput('');
      } else {
        Toast.show({
          type: 'error',
          text1: 'Invalid Email',
          text2: 'Please enter a valid and unique email address',
        });
        console.log('Invalid or duplicate email:', trimmedEmail);
        return;
      }
    }

    console.log('Final toEmails before submission:', toEmails);

    for (let cc of ccEmails) {
      if (!regex.test(cc)) {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: `Cc email "${cc}" is not valid`,
        });
        return;
      }
    }
    if (!toEmails.length > 0 || !emailMessage.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Email and message must not be empty',
      });
      return;
    }
    const emailData = {
      id: ticketDetails.id,
      email: toEmails,
      subject,
      cc: ccEmails,
      message: emailMessage,
      attachments: emailAttachments,
      signatureMessage,
      signature,
      appointment_type_id: selectedAppointmentType[0]?.id || '',
    };
    console.log('Sending emailData:', emailData);
    try {
      const res = await dispatch(emailSubmit(emailData)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res?.message,
      });
      console.log('emailData res', res);
      getThreads();
      handleEmailClose();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to send email',
      });
    }
  };
  const handleMemberSelect = async val => {
    const data = {
      ticket_id: selectedTicket.id,
      assignee_id: val.id,
    };
    try {
      const response = await dispatch(assignTicketToMember(data));
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: response?.payload?.message,
      });
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Error moving board',
      });
      console.log(err);
    }
  };

  const toggleImageCarousel = (elem, index) => {
    elem?.attachment_name && setImageSelected({ ...elem, index });
    setShowImageCarousel(!showImageCarousel);
  };
  const handleAppointModalClose = async () => {
    if (!appointmentModal) {
      try {
        const res = await dispatch(getAppointmentTypes()).unwrap();
        console.log("this is what i want to show", res)
        setAppointmentTypes(res.data);
      } catch (err) {
        console.log(err);
      }
    }
    setAppointmentDates({
      appointmentDate: null,
      startTime: null,
      endTime: null,
    });
    setAppointmentSalesPerson([]);
    setAppointmentBouncieItems([]);
    setAppointmentBouncieVehicles([]);
    setSelectedAppointmentType([]);
    showAppointmentModal(!appointmentModal);
    // --- Call getAppointmentTypes API and log response ---
    dispatch(getAppointmentTypes()).unwrap().then(res => {
      console.log('Appointment Types API response:', res);
    }).catch(err => {
      console.log('Appointment Types API error:', err);
    });
  };
  const handleEmailClose = () => {
    setCc('');
    setEmailMessage('');
    setEmailAttachments([]);
    selectedEmail && setSelectedEmail();
    showEmailModal(false);
  };
  const handleThreadToggle = () => {
    showThreadModal(!threadModal);
  };
  useEffect(() => {
    setEmailAttachments(selectedEmail?.attachments || []);
    selectedEmail && setSignature(selectedEmail?.signature || '');
    selectedEmail && setSignatureMessage(selectedEmail?.signature_text || '');
  }, [selectedEmail]);

  const handleAddEmail = () => {
    const trimmedEmail = emailInput.trim();
    const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;

    if (emailRegex.test(trimmedEmail) && !toEmails.includes(trimmedEmail)) {
      const updatedEmails = [...toEmails, trimmedEmail];
      setToEmails(updatedEmails);
      setEmailInput('');

      if (emailMessage) {
        setTimeout(() => onEmailSubmit(), 100);
      }
    } else {
      Toast.show({
        type: 'error',
        text1: 'Invalid Email',
        text2: 'Please enter a valid and unique email address',
      });
    }
  };



  const handleRemoveEmail = index => {
    const updatedEmails = [...toEmails];
    updatedEmails.splice(index, 1);
    setToEmails(updatedEmails);
  };

  const handleAddCcEmail = () => {
    const trimmedEmail = ccInput.trim();
    const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;

    if (emailRegex.test(trimmedEmail) && !ccEmails.includes(trimmedEmail)) {
      setCcEmails(prev => [...prev, trimmedEmail]);
      setCcInput('');
    } else {
      Toast.show({
        type: 'error',
        text1: 'Invalid Email',
        text2: 'Please enter a valid and unique cc email address',
      });
    }
  };


  const handleRemoveCcEmail = index => {
    const updated = [...ccEmails];
    updated.splice(index, 1);
    setCcEmails(updated);
  };

  const sendMessageToAPI = async message => {
    console.log('Sending message to API:', message);
    try {
      const res = await dispatch(getMessageResponse({ message })).unwrap();
      console.log('API response messageResponse :', res);

      const draftHtml = res?.data?.draft_message || '';
      const plainText = stripHtmlTags(draftHtml);

      setResponseMessage(plainText);
      console.log('API response messageResponse draft:', draft);
    } catch (err) {
      console.error('API error:', err);
    }
  };


  const handleMessageChange = text => {
    setEmailMessage(text);
    sendMessageToAPI(text);
  };
  const stripHtmlTags = (html) => {
    const text = html.replace(/<[^>]+>/g, '').trim();
    return text.replace(/&nbsp;/g, ' ');
  };
  useEffect(() => {
    if (draftEmailModal) {
      sendMessageToAPI(emailMessage);
    }
  }, [draftEmailModal])
  useEffect(() => {
    if (responseMessage) {
      setEmailMessage(responseMessage);
    }
  }, [responseMessage]);
  const updateTicket = async () => {
    if (ticketDetails) {
      let result = { custom_fields: {} };
      formData.forEach(field => {
        const match = customField.find(
          custom => custom.column_name === field.column_name
        );
        const value =
          field.column_name === 'email'
            ? JSON.stringify(textFields[field.column_name])
            : field.type === 'text' || field.type === 'number'
              ? textFields[field.column_name]
              : dates[field.column_name];
        if (match) {
          result.custom_fields[field.column_name] = value || null;
        } else {
          result[field.column_name] = value || null;
        }
      });
      console.log('updateTicket result', result);
      console.log('Final result with lat/lng:', { lat: result.lat, lng: result.lng });
      result['id'] = ticketDetails?.id;

      // Add lat and lng to the payload if they exist
      if (textFields.lat) {
        result.lat = textFields.lat;
        console.log('Using lat from textFields:', textFields.lat);
      } else if (latitude) {
        result.lat = latitude;
        console.log('Using lat from state:', latitude);
      }
      if (textFields.lng) {
        result.lng = textFields.lng;
        console.log('Using lng from textFields:', textFields.lng);
      } else if (longitude) {
        result.lng = longitude;
        console.log('Using lng from state:', longitude);
      }

      console.log("this is my getTicketDetails payload", result)
    
      try {
        setIsUpdating(true); // <-- Set loading true before API
        const res = await dispatch(updateTicketData(result)).unwrap();
        // console.log('this is my getTicketDetails res', res);
        getTicketDetails();
      } catch (err) {
        if (err.response) {
          console.log('Server error:', err.response.data);
        }
        console.log('Full error:', err);
      } finally {
        setIsUpdating(false);
      }
    }
  };
  const fieldsToWatch = ['address', 'email', 'mainDate'];
  useEffect(() => {
    if (lastChangedField && fieldsToWatch.includes(lastChangedField)) {
      const timeoutId = setTimeout(updateTicket, 2500);
      return () => clearTimeout(timeoutId);
    }
  }, [dates, textFields, lastChangedField]);
  useEffect(() => {
    updateTicket
  }, [emailList]);
  const onDownload = async (fileUrl, customFileName) => {
    console.log('TicketDetails: Starting download...');
    console.log('TicketDetails: File URL:', fileUrl);
    console.log('TicketDetails: Custom file name:', customFileName);

    if (!fileUrl) {
      console.log('TicketDetails: No file URL provided');
      Toast.show({
        type: 'error',
        text1: 'Download failed',
        text2: 'No file URL provided',
      });
      return;
    }

    try {
      const cleanFileName = customFileName || getCleanFileName(fileUrl);
      
      // For iOS, ensure we have a valid filename and path
      const sanitizedFileName = cleanFileName.replace(/[^a-zA-Z0-9.-]/g, '_');
      const destPath = Platform.OS === 'ios' 
        ? `${RNFS.DocumentDirectoryPath}/${sanitizedFileName}`
        : `${RNFS.DocumentDirectoryPath}/${cleanFileName}`;
      
      console.log('TicketDetails: Clean file name:', cleanFileName);
      console.log('TicketDetails: Destination path:', destPath);
      console.log('TicketDetails: Platform:', Platform.OS);
      
      // Check if URL is accessible
      try {
        const response = await fetch(fileUrl, { method: 'HEAD' });
        console.log('TicketDetails: URL accessibility check - Status:', response.status);
      } catch (urlError) {
        console.log('TicketDetails: URL accessibility check failed:', urlError);
      }
      
      // Check if destination directory exists
      const destDir = destPath.substring(0, destPath.lastIndexOf('/'));
      console.log('TicketDetails: Destination directory:', destDir);
      
      try {
        const dirExists = await RNFS.exists(destDir);
        console.log('TicketDetails: Directory exists:', dirExists);
        if (!dirExists) {
          console.log('TicketDetails: Creating directory...');
          await RNFS.mkdir(destDir);
        }
      } catch (dirError) {
        console.log('TicketDetails: Directory check/create error:', dirError);
      }
      
      const downloadResult = await RNFS.downloadFile({
        fromUrl: fileUrl,
        toFile: destPath,
      }).promise;

      console.log('TicketDetails: Download result:', downloadResult);
      console.log('TicketDetails: Status code:', downloadResult.statusCode);
      console.log('TicketDetails: Bytes written:', downloadResult.bytesWritten);

      if (downloadResult.statusCode === 200) {
        console.log('TicketDetails: Download successful');
        Toast.show({
          type: 'success',
          text1: 'Downloaded',
          text2: `Saved to ${destPath}`,
        });
      } else {
        console.log('TicketDetails: Download failed - Status code:', downloadResult.statusCode);
        Toast.show({
          type: 'error',
          text1: 'Download failed',
          text2: `Status: ${downloadResult.statusCode}`,
        });
      }
          } catch (error) {
        console.log('TicketDetails: Download error:', error);
        console.log('TicketDetails: Error message:', error.message);
        console.log('TicketDetails: Error stack:', error.stack);
        
        // For iOS, try alternative approach if first fails
        if (Platform.OS === 'ios') {
          console.log('TicketDetails: Trying alternative iOS download approach...');
          try {
            const altDestPath = `${RNFS.CachesDirectoryPath}/${sanitizedFileName}`;
            console.log('TicketDetails: Alternative path:', altDestPath);
            
            const altDownloadResult = await RNFS.downloadFile({
              fromUrl: fileUrl,
              toFile: altDestPath,
            }).promise;
            
            console.log('TicketDetails: Alternative download result:', altDownloadResult);
            
            if (altDownloadResult.statusCode === 200) {
              console.log('TicketDetails: Alternative download successful');
              Toast.show({
                type: 'success',
                text1: 'Downloaded',
                text2: `Saved to ${altDestPath}`,
              });
              return;
            }
          } catch (altError) {
            console.log('TicketDetails: Alternative download also failed:', altError);
          }
        }
        
        Toast.show({
          type: 'error',
          text1: 'Download failed',
          text2: error.message,
        });
      }
  };

  const onShare = async (fileUrl, customFileName) => {
    console.log('Sharing file:', fileUrl);

    try {
      const cleanFileName = customFileName || getCleanFileName(fileUrl);
      const extension = cleanFileName.split('.').pop().toLowerCase();
      const filePath = `${RNFS.CachesDirectoryPath}/${cleanFileName}`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: fileUrl,
        toFile: filePath,
      }).promise;

      if (downloadResult.statusCode === 200) {
        let mimeType = 'application/octet-stream';
        if (extension === 'pdf') mimeType = 'application/pdf';
        else if (extension === 'jpg' || extension === 'jpeg') mimeType = 'image/jpeg';
        else if (extension === 'png') mimeType = 'image/png';

        const shareOptions = {
          title: 'Share File',
          message: 'Check out this file!',
          url: Platform.OS === 'android' ? `file://${filePath}` : filePath,
          type: mimeType,
        };

        const result = await Share.open(shareOptions);
        console.log('Share result:', result);
      } else {
        console.error('Failed to download file:', downloadResult.statusCode);
      }
    } catch (error) {
      if (error?.message !== 'User did not share') {
        console.error('Error sharing:', error.message);
      }
    }
  };

  const getCleanFileName = (url) => {
    const fullName = url.split('/').pop();
    return fullName?.split('?')[0] || 'shared-file.pdf';
  };


  const makeCoverImage = async () => {
    const data = {
      ticket_id: ticketDetails.id,
      ticket_attachment_id: imageSelected.id,
      image: imageSelected.attachment,
    };
    try {
      const res = await dispatch(replaceTicketImage(data)).unwrap();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: res.message,
      });
      setImageSettingModal(false);
      getBoardDetails();
    } catch (err) {
      console.log(err);
    }
  };
  const imageSetting = elem => {
    elem?.id && setImageSelected(elem);
    setImageSettingModal(!imageSettingModal);
  };
  useEffect(() => {
    const timeoutId = setTimeout(updateTicket, 2500);
    return () => clearTimeout(timeoutId);
  }, [dates, textFields]);

  const activeDrawing = async () => {
    const data = {
      ticket_id: ticketDetails?.id,
      drawing_id: selectedAttachment.current.drawing_id,
    };
    try {
      const res = await dispatch(activateDrawing(data)).unwrap();
      getArsiteAttachments();
      setShowConfirmationModal(false);
    } catch (err) {
      console.log(err);
    }
  };
  const handleDeselectDrawing = async () => {
    const data = {
      ticket_id: ticketDetails?.id,
      drawing_id: "",
    };
    try {
      const res = await dispatch(deselectDrawing(data)).unwrap();
      getArsiteAttachments();
      setShowConfirmationModal(false);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Drawing deselected successfully',
      });
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to deselect drawing',
      });
    }
  };
  const currentStyles = isDarkMode ? darkModeStyles : lightModeStyles;
  // Paste image handler
  const handlePasteImage = async () => {
    // Platform/OS version check
    let isSupported = false;
    if (Platform.OS === 'ios') {
      // iOS 14+
      const majorVersionIOS = parseInt(Platform.Version, 10);
      isSupported = majorVersionIOS >= 14;
    } else if (Platform.OS === 'android') {
      // Android 13+ (API 33+)
      isSupported = Platform.Version >= 33;
    }

    if (!isSupported) {
      Toast.show({
        type: 'error',
        text1: 'Not Supported',
        text2: 'Pasting images from clipboard is only supported on iOS 14+ and Android 13+.',
      });
      return;
    }

    try {
      // Try to get base64 image
      let base64 = null;
      if (Clipboard.getImage) {
        base64 = await Clipboard.getImage();
      }
      if (base64 && typeof base64 === 'string' && base64.length > 0) {
        setPastedImage(`data:image/png;base64,${base64}`);
        setShowPasteModal(true);
        return;
      }
      // If not base64, try to get string (URL)
      const clipboardString = await Clipboard.getString();
      // Check if it's a valid image URL
      if (
        clipboardString &&
        (clipboardString.startsWith('http://') || clipboardString.startsWith('https://')) &&
        clipboardString.match(/\.(jpeg|jpg|png|gif|webp|bmp)$/i)
      ) {
        setPastedImage(clipboardString);
        setShowPasteModal(true);
        return;
      }
      Toast.show({
        type: 'error',
        text1: 'No image found',
        text2: 'Clipboard does not contain a valid image or image URL. Try copying an image from your gallery, browser, or right-click and copy image address.',
      });
    } catch (err) {
      console.error('Error in handlePasteImage:', err);
      Toast.show({
        type: 'error',
        text1: 'Paste failed',
        text2: err.message || 'Unknown error occurred while pasting image.',
      });
    }
  };

  // Upload pasted image
  const uploadPastedImage = async () => {
    if (!pastedImage) return;
    try {
      setImageLoader(true);
      const formData = new FormData();
      let fileName = `pasted_image_${Date.now()}.png`;
      let fileUri = pastedImage;
      let fileType = 'image/png';
      let isUrl = false;
      // If pastedImage is a URL, fetch the image and convert to blob
      if (
        typeof pastedImage === 'string' &&
        (pastedImage.startsWith('http://') || pastedImage.startsWith('https://'))
      ) {
        isUrl = true;
        // Try to get file extension
        const extMatch = pastedImage.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
        if (extMatch) {
          fileType = `image/${extMatch[1].toLowerCase()}`;
          fileName = `pasted_image_${Date.now()}.${extMatch[1].toLowerCase()}`;
        }
        // Fetch the image and get blob/base64
        const response = await fetch(pastedImage);
        const blob = await response.blob();
        // React Native FormData needs a file object with uri, type, name
        // We need to create a local file from blob (RNFS or expo-file-system)
        // For simplicity, use URL directly if possible (Android), or convert to base64 (iOS)
        // Try to use URL as uri (works on Android), fallback to base64 for iOS
        if (Platform.OS === 'android') {
          formData.append('attachments[]', {
            uri: pastedImage,
            type: fileType,
            name: fileName,
          });
        } else {
          // Convert blob to base64
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64data = reader.result.split(',')[1];
            formData.append('attachments[]', {
              uri: `data:${fileType};base64,${base64data}`,
              type: fileType,
              name: fileName,
            });
            await uploadToServer(formData);
          };
          reader.readAsDataURL(blob);
          return; // Don't continue, upload will happen in onloadend
        }
      } else {
        // base64 data uri
        formData.append('attachments[]', {
          uri: pastedImage,
          type: fileType,
          name: fileName,
        });
      }
      await uploadToServer(formData);
    } catch (error) {
      setImageLoader(false);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to upload pasted image',
      });
    }
  };

  // Helper for uploading
  const uploadToServer = async (formData) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/add-attachment/${ticketDetails.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: progressEvent => {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
            if (percent === 100) {
              setUploadMessage('Processing on server...');
            }
            setUploadProgress(percent);
          },
        },
      );
      setImageLoader(false);
      setUploadMessage('Uploading...');
      setShowPasteModal(false);
      setPastedImage(null);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Image has been uploaded',
      });
      getTicketDetails();
    } catch (error) {
      setImageLoader(false);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Failed to upload pasted image',
      });
    }
  };

  // Handler for PasteInput
  const handlePasteInput = (error, files) => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: 'Paste failed',
        text2: error,
      });
      return;
    }
    if (files && files.length > 0) {
      setPastedFiles(files);
      setShowPasteModal(true);
    } else {
      Toast.show({
        type: 'error',
        text1: 'No file found',
        text2: 'Clipboard does not contain a valid image or file.',
      });
    }
  };
  const handleAttachmentUpdate = (updated) => {
    setAttachments(prev =>
      prev.map(item =>
        item.id === updated.id ? { ...item, attachment_name: updated.attachment_name } : item
      )
    );
  };
  return (
    <>
      <KeyboardAwareScrollView>
        <View
          style={{
            paddingTop: Platform.OS === 'ios' ? height * 0.07 : height * 0.01,
            backgroundColor: currentStyles.backgroundColor,
          }}>
          <View
            style={[
              styles.headerContainer,
              { backgroundColor: currentStyles.backgroundColor },
            ]}>
            <TouchableOpacity onPress={goback} style={{}}>
              <Image
                source={require('../assets/arrow_back.png')}
                style={[
                  styles.nav,
                  {
                    tintColor: isDarkMode ? '#fff' : '#000',
                  },
                ]}
              />
            </TouchableOpacity>
            <Text style={[styles.headerText, { color: currentStyles.textColor }]}>
              {ticketDetails?.board_name}-{ticketDetails?.column_name}
            </Text>
            <View />
          </View>
          <Text style={[{ color: currentStyles.textColor, fontSize: 12, padding: 8, lineHeight: 18, paddingHorizontal: 12 }]}>
            {[
              ticketDetails?.address,
              ticketDetails?.roofer__contractor_name,
              ticketDetails?.hO,
            ]
              .filter(Boolean)
              .join(' - ')}
          </Text>
          {ticketDetails?.image && (
            <Pressable
              onPress={() => {
                toggleImageCarousel(
                  images.find(elem => elem.s3_url === ticketDetails.image),
                  images.findIndex(elem => elem.s3_url === ticketDetails.image),
                );
              }}>
              <FastImage
                key={ticketDetails?.image}
                source={{
                  uri: ticketDetails.image,
                  priority: FastImage.priority.high,
                }}
                style={styles.headerImage}
              />
            </Pressable>
          )}
        </View>
        <View
          style={[
            styles.container,
            { backgroundColor: currentStyles.backgroundColor },
          ]}>
          <View style={styles.btnContainer}>
            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'Text View'.toLowerCase()
            ) &&
              (
                <TouchableOpacity
                  style={[styles.Watchbox, { width: 150 }]}
                  onPress={showConversation}>
                  <Text
                    style={[
                      styles.WatchboxText,
                      ,
                      { color: currentStyles.textColor },
                    ]}>
                    Show Conversation
                  </Text>
                </TouchableOpacity>
              )}

            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'Email'.toLowerCase()
            ) && (
                <TouchableOpacity
                  style={[styles.Watchbox, { width: 150 }]}
                  onPress={showEmail}>
                  <Text
                    style={[
                      styles.WatchboxText,
                      ,
                      { color: currentStyles.textColor },
                    ]}>
                    New Email
                  </Text>
                </TouchableOpacity>
              )
            }
            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'email'
            ) && (
                <>
                  <TouchableOpacity
                    style={[styles.Watchbox, { width: 150 }]}
                    onPress={() => setDraftEmailModal(true)}>
                    <Text style={[styles.WatchboxText, { color: currentStyles.textColor }]}>
                      Draft Email
                    </Text>
                  </TouchableOpacity>
                </>
              )}

            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'Create Invoice'.toLowerCase()
            ) && (
                <TouchableOpacity
                  style={[styles.Watchbox, { width: 150 }]}
                  onPress={() => setShowInvoice(true)}>
                  <Text
                    style={[
                      styles.WatchboxText,
                      ,
                      { color: currentStyles.textColor },
                    ]}>
                    Create Invoice
                  </Text>
                </TouchableOpacity>
              )
            }

            {ticketDetails?.arcsite_id && arsiteAttachments?.length > 0 && (
              <TouchableOpacity
                style={[styles.Watchbox, { width: 150 }]}
                onPress={() => setShowArcsiteInvoice(true)}>
                <Text
                  style={[
                    styles.WatchboxText,
                    ,
                    { color: currentStyles.textColor },
                  ]}>
                  Arcsite Invoice
                </Text>
              </TouchableOpacity>
            )}
            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'View Invoice'.toLowerCase()
            ) &&
              (
                <TouchableOpacity
                  style={[styles.Watchbox, { width: 150 }]}
                  onPress={() => setShowViewInvoice(true)}>
                  <Text
                    style={[
                      styles.WatchboxText,
                      ,
                      { color: currentStyles.textColor },
                    ]}>
                    View Invoice
                  </Text>
                </TouchableOpacity>
              )}

            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'Email'.toLowerCase()
            ) && (
                <TouchableOpacity
                  style={[styles.Watchbox, { width: 150 }]}
                  onPress={handleThreadToggle}>
                  <Text
                    style={[
                      styles.WatchboxText,
                      ,
                      { color: currentStyles.textColor },
                    ]}>
                    Show Thread
                  </Text>
                </TouchableOpacity>
              )
            }
            {userData?.role_permissions?.some(
              (perm) => perm.toLowerCase() === 'Add Appointments'.toLowerCase()
            ) &&
              (
                <TouchableOpacity
                  style={[styles.Watchbox, { width: 150 }]}
                  onPress={handleAppointModalClose}>
                  <Text
                    style={[
                      styles.WatchboxText,
                      ,
                      { color: currentStyles.textColor },
                    ]}>
                    Add Appointments
                  </Text>
                </TouchableOpacity>
              )}
          </View>

          <View style={styles.AttachmentCantainer}>
            <View style={[styles.buttonCantainer]}>
              <Image
                source={require('../assets/attach_file2.png')}
                style={[
                  styles.attachimg,
                  {
                    tintColor: isDarkMode ? '#fff' : '#000',
                  },
                ]}
              />
              <Text
                style={[
                  styles.Descriptiontitle,
                  { color: currentStyles.textColor },
                ]}>
                Photos
              </Text>
            </View>
            <View style={styles.feedbackCantainer}>
              <TouchableOpacity
                style={[styles.Watchbox, { marginTop: 0, padding: 3, width: 55 }]}
                onPress={handleImagePick}
                disabled={imageLoader || loading}>
                {imageLoader ? (
                  <ActivityIndicator
                    color={currentStyles.textColor}
                    size={20}
                  />
                ) : (
                  <Text
                    style={[
                      styles.WatchboxText,
                      { color: currentStyles.textColor },
                    ]}>
                    Add
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.ticketDetailContainer}>
            {/* {images.map((elem, index) => {
              return (
                <Pressable
                  key={index}
                  onPress={() => toggleImageCarousel(elem, index)}>
                  <FastImage
                    source={{
                      uri: elem.s3_url,
                      priority: FastImage.priority.high,
                    }}
                    style={{height: 100, width: 100}}
                  />
                  <Pressable
                    style={styles.imageSettingIcon}
                    onPress={() => imageSetting(elem)}>
                    <Image
                      source={require('../assets/settingIcon.png')}
                      style={{height: 20, width: 20}}
                    />
                  </Pressable>
                </Pressable>
              );
            })} */}
            <PaginatedImageGrid
              images={images}
              currentStyles={currentStyles}
              toggleImageCarousel={toggleImageCarousel}
              imageSetting={imageSetting}
            />
          </View>
          <View style={[styles.AttachmentCantainer, { marginTop: 10 }]}>
            <View style={styles.buttonCantainer}>
              <Image
                source={require('../assets/attach_file2.png')}
                style={[
                  styles.attachimg,
                  {
                    tintColor: isDarkMode ? '#fff' : '#000',
                  },
                ]}
              />
              <Text
                style={[
                  styles.Descriptiontitle,
                  { color: currentStyles.textColor },
                ]}>
                Other Files
              </Text>
            </View>

            <View style={styles.feedbackCantainer}>
              <TouchableOpacity
                style={[styles.Watchbox, { marginTop: 0, padding: 3, width: 55 }]}
                onPress={handleDocPick}
                disabled={loading || imageLoader}>
                {loading ? (
                  <ActivityIndicator
                    color={currentStyles.textColor}
                    size={20}
                  />
                ) : (
                  <Text
                    style={[
                      styles.WatchboxText,
                      { color: currentStyles.textColor },
                    ]}>
                    Add
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
          {ticketDetails?.attachments?.length > 0 ? (
            ticketDetails.attachments.map((elem, index) => {
              if (
                !elem?.attachment_name?.toLowerCase().match(/\.(png|jpg|jpeg)$/)
              ) {
                return (
                  <View style={styles.FilesCantainer} key={index}>
                    <View
                      style={{
                        flexDirection: 'row',
                        gap: 14,
                        alignItems: 'center',
                        flexShrink: 1,
                      }}>
                      <TouchableOpacity
                        onPress={() => {
                          if (elem.attachment_name.toLowerCase().endsWith('.pdf')) {
                            setPdfUrl(elem.s3_url);
                            setShowPDF(true);
                          } else {
                            Linking.openURL(elem.s3_url);
                          }
                        }}
                        style={[
                          styles.FilesBox,
                          { backgroundColor: currentStyles.backgroundColor },
                        ]}>
                        <Image
                          source={require('../assets/uploadicon.png')}
                          style={[styles.FilesBoxImg]}
                        />
                        <View style={{ gap: 5, flexShrink: 1 }}>
                          <Text
                            style={[
                              styles.FilesBoxText,
                              { color: currentStyles.textColor },
                            ]}>
                            {elem.attachment_name}
                          </Text>
                          <Text style={[styles.FilesBoxText, { color: '#777' }]}>
                            {elem.created_at}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => {
                          setEditableAttachment(elem);
                          setEditModalVisible(true);
                        }}
                        style={[
                          styles.Watchbox,
                          { marginTop: 0, padding: 4, width: 25 },
                        ]}>
                        <Image
                          source={require('../assets/editing.png')}
                          style={[
                            styles.optionsimg,
                            {
                              tintColor: isDarkMode ? '#fff' : '#000',
                              width: 18,
                              height: 18,
                            },
                          ]}
                        />
                      </TouchableOpacity>


                      <TouchableOpacity
                        onPress={() => onShare(elem.s3_url)}
                        activeOpacity={0.8}
                        style={[
                          styles.Watchbox,
                          { marginTop: 0, padding: 4, width: 25 },
                        ]}>
                        <Image
                          source={require('../assets/share.png')}
                          style={[
                            styles.optionsimg,
                            {
                              tintColor: isDarkMode ? '#fff' : '#000',
                              width: 18,
                              height: 18,
                            },
                          ]}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => onDelete(elem.id)}
                        style={[
                          styles.Watchbox,
                          { marginTop: 0, padding: 4, width: 25 },
                        ]}>
                        <Image
                          source={require('../assets/trash-2.png')}
                          style={[
                            styles.optionsimg,
                            {
                              tintColor: isDarkMode ? '#fff' : '#000',
                              width: 18,
                              height: 18,
                            },
                          ]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }
            })
          ) : (
            <Text style={{ color: currentStyles.textColor, marginTop: 10 }}>
              {' '}
              No Attachments{' '}
            </Text>
          )}
          <EditAttachmentModal
            visible={editModalVisible}
            onClose={() => setEditModalVisible(false)}
            attachment={editableAttachment}
            onUpdated={handleAttachmentUpdate}
            onRefresh={getTicketDetails}
          />
          <View style={[styles.AttachmentCantainer, { marginTop: 20 }]}>
            <View style={[styles.buttonCantainer]}>
              <Image
                source={require('../assets/attach_file2.png')}
                style={[
                  styles.attachimg,
                  {
                    tintColor: isDarkMode ? '#fff' : '#000',
                  },
                ]}
              />
              <Text
                style={[
                  styles.Descriptiontitle,
                  { color: currentStyles.textColor },
                ]}>
                Arcsite Attachment
              </Text>
            </View>
          </View>
          <View style={[styles.buttonCantainer, { marginTop: 10 }]}>
            <Text
              style={[
                styles.Descriptiontitle,
                { color: currentStyles.textColor },
              ]}>
              Files
            </Text>
            {ticketDetails?.arcsite_id && arsiteAttachments?.length > 0 && arsiteAttachments.some(att => att.active === 1) && (
              <TouchableOpacity
                onPress={() => {
                  setConfirmationAction('deselect');
                  setShowConfirmationModal(true);
                  selectedAttachment.current = arsiteAttachments.find(att => att.active === 1);
                }}
                style={{
                  backgroundColor: '#ff4444',
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 8,
                  marginLeft: 10,
                }}>
                <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>
                  Deselect
                </Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.FilesCantainer}>
            <View
              style={{
                flexDirection: 'row',
                gap: 14,
                alignItems: 'center',
                flexWrap: 'wrap',
              }}>
              {ticketDetails?.arcsite_id && arsiteAttachments?.length > 0 ? (
                arsiteAttachments?.map((elem, index) => (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => getAttachmentDetail(elem)}
                    key={index}
                    style={[
                      styles.FilesBox,
                      { backgroundColor: currentStyles.backgroundColor },
                    ]}>
                    <Image
                      source={require('../assets/uploadicon.png')}
                      style={[styles.FilesBoxImg]}
                    />
                    <Text
                      style={[
                        styles.FilesBoxText,
                        { color: currentStyles.textColor },
                      ]}>
                      {elem.drawing_name}
                    </Text>
                    <RadioBtn
                      selected={elem.active === 1 ? true : false}
                      onPress={() => {
                        setConfirmationAction('select');
                        setShowConfirmationModal(true);
                        selectedAttachment.current = elem;
                      }}
                    />
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={{ color: currentStyles.textColor }}>
                  No Arcsite Attachment
                </Text>
              )}
            </View>
          </View>
          {ticketDetails?.comments && (
            <>
              <View style={[styles.buttonCantainer, { marginTop: 20 }]}>
                <Image
                  source={require('../assets/Description.png')}
                  style={[
                    styles.DescriptionImg,
                    {
                      tintColor: isDarkMode ? '#fff' : '#000',
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.Descriptiontitle,
                    { color: currentStyles.textColor },
                  ]}>
                  Original Information
                </Text>
              </View>
              <Text
                style={[
                  styles.DescriptionText,
                  { color: currentStyles.textColor },
                ]}>
                {ticketDetails?.comments}
              </Text>
            </>
          )}

          <View style={[styles.FilesCantainer, { marginTop: 20 }]}>
            <View style={[styles.buttonCantainer]}>
              <Image
                source={require('../assets/Activity.png')}
                style={[
                  styles.DescriptionImg,
                  {
                    tintColor: isDarkMode ? '#fff' : '#000',
                  },
                ]}
              />
              <Text
                style={[
                  styles.Descriptiontitle,
                  { color: currentStyles.textColor },
                ]}>
                Activity
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.Watchbox, { marginTop: 0, width: 111, padding: 6 }]}
              onPress={() => setShowDetail(!showDetail)}>
              <Text
                style={[styles.WatchboxText, { color: currentStyles.textColor }]}>
                {showDetail ? 'Hide details' : 'Show details'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.FilesCantainer, { marginBottom: 10 }]}>
            <View style={styles.ProfileName}>
              <Text style={styles.ProfileText}>AG</Text>
            </View>
            <TextInput
              style={[styles.textArea, { color: currentStyles.textColor }]}
              placeholder="Write a comment..."
              placeholderTextColor={currentStyles.textColor}
              multiline={true}
              numberOfLines={4}
              value={activityText}
              onChangeText={text => setActivityText(text)}
            />
            <TouchableOpacity onPress={addActivity}>
              <Image
                source={require('../assets/send.png')}
                style={{ width: 25, height: 25 }}
              />
            </TouchableOpacity>
          </View>
          {activity?.data?.map((elem, index) => {
            if (elem.type === 'comment') {
              return (
                <Text
                  key={index}
                  style={[
                    styles.DescriptionText,
                    { color: currentStyles.textColor },
                  ]}>
                  <Text style={{ fontWeight: '600' }}>{elem.user_name}:</Text>{' '}
                  {elem?.comment.trim()},
                  <Text style={{ fontWeight: '600' }}>{elem.created_at}.</Text>
                </Text>
              );
            } else if (elem.type === 'history' && showDetail) {
              return (
                <Text
                  key={index}
                  style={[
                    styles.DescriptionText,
                    { color: currentStyles.textColor },
                  ]}>
                  <Text style={{ fontWeight: '600' }}>{elem.user_name}:</Text>{' '}
                  {elem?.message.trim()},
                  <Text style={{ fontWeight: '600' }}>{elem.created_at}.</Text>
                </Text>
              );
            }
          })}
          {activity.current_page < activity.last_page && showDetail && (
            <Text
              style={{
                color: currentStyles.textColor,
                paddingHorizontal: 15,
                paddingVertical: 10,
              }}
              onPress={() => getComments(activity.current_page + 1)}>
              Load More
            </Text>
          )}

          <View style={[styles.buttonCantainer, { marginTop: 20 }]}>
            <Text
              style={[
                styles.Descriptiontitle,
                { color: currentStyles.textColor },
              ]}>
              Add to Card
            </Text>
          </View>
          <View>
            <View style={{ marginTop: 15 }}>
              <ContactSelect
                isDarkMode={isDarkMode}
                options={selectedTicket.board_members}
                selectedValue={selectedLabels}
                setSelectedValue={setSelectedLabels}
                placeholder="Select Members"
                placeholderTextColor={currentStyles.textColor}
                onSelect={handleMemberSelect}
              />
            </View>

            <Pressable
              style={styles.move}
              onPress={() => setModalVisible(true)}>
              <Image
                source={require('../assets/contactimg.png')}
                style={[
                  styles.contactimg,
                  {
                    tintColor: isDarkMode ? '#fff' : '#000',
                  },
                ]}
              />
              <Text style={[styles.movetext, { color: currentStyles.textColor }]}>
                Labels
              </Text>
            </Pressable>

            <View style={{ marginTop: 15 }}>
              <TouchableOpacity
                style={styles.DateTimePicker}
                onPress={() => activateDatePicker('mainDate')}>
                <TextInput
                  value={dates['mainDate']?.toLocaleDateString('en-US')}
                  placeholder={dateFields[0].placeholder}
                  placeholderTextColor={currentStyles.textColor}
                  editable={false}
                  style={{
                    color: currentStyles.textColor,
                    fontWeight: 300,
                    width: '90%',
                  }}
                />
                {dates['mainDate'] ? (
                  <Pressable
                    onPress={() => handleDateChange('mainDate', null)}>
                    <Image
                      source={require('../assets/cancel.png')}
                      style={[
                        styles.contactimg,
                        { tintColor: isDarkMode ? '#fff' : '#000' },
                      ]}
                    />
                  </Pressable>
                ) : (
                  <Image
                    source={require('../assets/Calendar.png')}
                    style={[
                      styles.contactimg,
                      { tintColor: isDarkMode ? '#fff' : '#000' },
                    ]}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.buttonCantainer, { marginTop: 20 }]}>
            <Text
              style={[
                styles.Descriptiontitle,
                { color: currentStyles.textColor },
              ]}>
              Action
            </Text>
          </View>
          {userData?.role_permissions?.some(
            (perm) => perm.toLowerCase() === 'Ticket Moving'.toLowerCase()
          ) &&
            (
              <Pressable style={styles.move} onPress={() => setMoveModal(true)}>
                <Image
                  source={require('../assets/contactimg.png')}
                  style={[
                    styles.contactimg,
                    {
                      tintColor: isDarkMode ? '#fff' : '#000',
                    },
                  ]}
                />
                <Text style={[styles.movetext, { color: currentStyles.textColor }]}>
                  Move
                </Text>
              </Pressable>
            )}
          {userData?.role_permissions?.some(
            (perm) => perm.toLowerCase() === 'Ticket Copying'.toLowerCase()
          ) && (
              <Pressable style={styles.move} onPress={() => setCopyModal(true)}>
                <Image
                  source={require('../assets/contactimg.png')}
                  style={[
                    styles.contactimg,
                    {
                      tintColor: isDarkMode ? '#fff' : '#000',
                    },
                  ]}
                />
                <Text style={[styles.movetext, { color: currentStyles.textColor }]}>
                  Copy
                </Text>
              </Pressable>
            )
          }


          {formData.map(field => {
            const label =
              field?.label
                .replace(/__/g, '/')
                .replace(/_/g, ' ')
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ') +
              (requiredFields.some(
                req => req.toLowerCase() === field.column_name.toLowerCase(),
              )
                ? ' *'
                : '');
            if (field.column_name === 'roofer__contractor') {
              return (
                <View style={{ marginVertical: 5 }} key={field.column_name}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {label}:
                  </Text>
                  <Dropdown
                    padding={7}
                    data={rooferContractorList}
                    selectedItems={rooferContractor}
                    toggleSelection={elem => {
                      console.log('🔍 Full roofer contractor elem:', elem);
                      console.log('🎯 Contractor Salesmen:', elem.salesman);
                      console.log('📊 elem.salesman type:', typeof elem.salesman);
                      console.log('📊 elem.salesman is array:', Array.isArray(elem.salesman));
                      console.log('📊 elem.salesman length:', elem.salesman?.length);
                      
                      // Log all properties of elem to see what's available
                      console.log('🔍 All roofer contractor elem properties:', Object.keys(elem));
                      
                      setRooferContractorsalesman(elem.salesman || []);
                      // Force immediate state update for testing 
                      const newRooferContractor = [elem];
                      console.log('🎯 Setting rooferContractor to:', newRooferContractor);
                      setRooferContractor(newRooferContractor);
                      handleTextChange(field.column_name, elem.id);
                      setSalesperson([]);
                    }}
                    placeholder={'Roofer/contractor'}
                    primaryColor={currentStyles.backgroundColor}
                    textColor={isDarkMode ? '#fff' : '#333'}
                    borderColor="#ccc"
                    title={'name'}
                  />
                </View>
              );
            }
            if (field.column_name === 'estimator') {
              return (
                <View style={{ marginVertical: 5 }} key={field.column_name}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {label}:
                  </Text>
                  <Dropdown
                    padding={7}
                    data={estimatorList}
                    selectedItems={estimator}
                    toggleSelection={elem => {
                      if (hasEditPermission) {
                        console.log('Selected Estimator:', elem);
                        setEstimator([elem]);
                        handleTextChange(field.column_name, elem.id);
                      }
                    }}
                    primaryColor={currentStyles.backgroundColor}
                    textColor={isDarkMode ? '#fff' : '#333'}
                    borderColor="#ccc"
                    placeholder={'Estimator'}
                    title={'name'}
                  />
                </View>
              );
            }
            if (field.column_name === 'salesman') {
              return (
                <View style={{ marginVertical: 5 }} key={field.column_name}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {label}:
                  </Text>
                  <Dropdown
                    padding={7}
                    data={salespersonList}
                    selectedItems={salesPerson}
                    noDataText="No Salesmen Found"
                    toggleSelection={elem => {
                      if (hasEditPermission) {
                        console.log('🔍 Full elem object:', elem);
                        console.log('🎯 Contractor Salesmen:', elem.salesman);
                        console.log('📊 elem.salesman type:', typeof elem.salesman);
                        console.log('📊 elem.salesman is array:', Array.isArray(elem.salesman));
                        console.log('📊 elem.salesman length:', elem.salesman?.length);
                        
                        // Log all properties of elem to see what's available
                        console.log('🔍 All elem properties:', Object.keys(elem));
                        
                        setRooferContractorsalesman(elem.salesman || []);
                        setSalesperson([elem]);
                        handleTextChange(field.column_name, elem.id);
                        
                        console.log('Selected Salesman:', elem);
                        if (elem.email) {
                          handleTextChange('salesman_email', elem.email);
                        }
                        if (elem.phone_no) {
                          handleTextChange('salesman_phone_#', elem.phone_no);
                        }
                      }
                    }}
                    placeholder={'Salesman'}
                    title={'name'}
                    primaryColor={currentStyles.backgroundColor}
                    textColor={isDarkMode ? '#fff' : '#333'}
                    borderColor="#ccc"
                  />
                </View>
              );
            }
            if (field.column_name === 'address') {
              return (
                <View style={{ marginVertical: 5 }} key={field.column_name}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {label}:
                  </Text>
                  <GoogleAutocomplete
                    onSelect={val => {
                      if (hasEditPermission) {
                        setLocation(val.address || val);
                        setCity(val.city || '');
                        handleTextChange(field.column_name, val.address || val);
                        // If there's a city field, update it too
                        const cityField = formData.find(f => f.column_name === 'city');
                        if (cityField && val.city) {
                          handleTextChange('city', val.city);
                        }
                        // Update latitude and longitude if available
                        if (val.lat && val.lng) {
                          setLatitude(val.lat);
                          setLongitude(val.lng);
                          handleTextChange('lat', val.lat);
                          handleTextChange('lng', val.lng);
                        }
                      }
                    }}
                    location={location}
                    darkMode={isDarkMode}
                    setLocation={(text) => {
                      setLocation(text);
                      if (hasEditPermission) {
                        handleTextChange('address', text);
                      }
                    }}
                    currentStyles={currentStyles}
                  />
                </View>
              );
            }
            if (field.column_name === 'city') {
              return (
                <View style={{ marginVertical: 5 }} key={field.column_name}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {label}:
                  </Text>
                  <TextInput
                    style={[styles.input, { color: currentStyles.textColor }]}
                    placeholder="Enter city"
                    placeholderTextColor={currentStyles.textColor}
                    value={textFields[field.column_name] || city}
                    onChangeText={text => {
                      if (hasEditPermission) {
                        setCity(text);
                        handleTextChange(field.column_name, text);
                      }
                    }}
                    editable={hasEditPermission}
                  />
                </View>
              );
            }
            if (field.column_name === 'email') {
              return (
                <View style={{ marginVertical: 5 }} key={field.column_name}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {label}:
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TextInput
                      style={[styles.input, { flex: 1, color: currentStyles.textColor }]}
                      placeholder="Enter email"
                      placeholderTextColor={currentStyles.textColor}
                      value={emailInput}
                      onChangeText={setEmailInput}
                      editable={hasEditPermission}
                    />
                    <TouchableOpacity
                      onPress={() => {
                        const trimmed = emailInput.trim();
                        console.log('Trying to add:', trimmed);
                        const isValid =
                          trimmed &&
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) &&
                          !emailList.includes(trimmed);
                        if (isValid) {
                          const updatedList = [...emailList, trimmed];
                          console.log('Adding email:', updatedList);
                          setEmailList(updatedList);
                          setEmailInput('');
                          handleTextChange(field.column_name, updatedList);
                        } else {
                          console.log('Invalid or duplicate email');
                          Alert.alert('Invalid Email', 'Please enter a valid and unique email.');
                        }
                      }}
                      style={{ marginLeft: 8, backgroundColor: '#00133F', padding: 8, borderRadius: 4 }}
                    >
                      <Text style={{ color: '#fff', fontWeight: 'bold' }}>Add</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
                    {emailList.map((email, index) => (
                      <View
                        key={index}
                        style={{
                          backgroundColor: '#00133F',
                          borderRadius: 6,
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          flexDirection: 'row',
                          alignItems: 'center',
                          margin: 4,
                        }}
                      >
                        <Text style={{ color: '#fff' }}>{email}</Text>
                        <TouchableOpacity
                          onPress={() => {
                            const updatedList = emailList.filter(e => e !== email);
                            setEmailList(updatedList);
                            handleTextChange(field.column_name, updatedList);
                          }}
                          style={{ marginLeft: 6 }}
                        >
                          <Text style={{ color: '#fff', fontWeight: 'bold' }}>×</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              );
            }
            if (field.type === 'text' || field.type === 'number') {
              return (
                <View style={{ marginVertical: 5 }} key={field.column_name}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {label}:
                  </Text>
                  <TextInput
                    style={[styles.input, { color: currentStyles.textColor }]}
                    placeholder={` ${label.replace('*', '')}`}
                    placeholderTextColor={currentStyles.textColor}
                    value={textFields[field.column_name] || ''}
                    onChangeText={text => handleTextChange(field.column_name, text)}
                    editable={hasEditPermission}
                  />
                </View>
              );
            } else if (field.type === 'date') {
              return (
                <View key={field.column_name} style={{ marginTop: 10 }}>
                  <Text style={[styles.label, { color: currentStyles.textColor }]}>
                    {field.label}:
                  </Text>
                  <TouchableOpacity
                    style={styles.DateTimePicker}
                    onPress={() => {
                      if (hasEditPermission) {
                        activateDatePicker(field.column_name);
                      }
                    }}>
                    <TextInput
                      value={
                        dates[field.column_name]
                          ? dates[field.column_name].toLocaleDateString('en-US')
                          : ''
                      }
                      placeholder={field.label}
                      placeholderTextColor={currentStyles.textColor}
                      editable={false}
                      style={{
                        color: currentStyles.textColor,
                        fontWeight: '300',
                      }}
                    />
                    {dates[field.column_name] && hasEditPermission ? (
                      <Pressable
                        onPress={() => handleDateChange(field.column_name, null)}>
                        <Image
                          source={require('../assets/cancel.png')}
                          style={[
                            styles.contactimg,
                            { tintColor: isDarkMode ? '#fff' : '#000' },
                          ]}
                        />
                      </Pressable>
                    ) : (
                      <Image
                        source={require('../assets/Calendar.png')}
                        style={[
                          styles.contactimg,
                          { tintColor: isDarkMode ? '#fff' : '#000' },
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                </View>
              );
            }
          })}

          <View style={styles.addFileBtnContainer}>
            <TouchableOpacity onPress={goback} style={styles.Addfile}>
              <Text style={styles.AddfileText}>Cancel</Text>
            </TouchableOpacity>
          </View>
          <Modal
            animationType="fade"
            transparent={true}
            visible={showConversations}
            onRequestClose={() => {
              Alert.alert('Second modal has been closed.');
              setShowConversation(!showConversations);
            }}>
            <TouchableOpacity
              style={styles.conversationContainer}
              activeOpacity={1}
              onPress={() => setShowConversation(!showConversations)}>
              <TouchableOpacity
                style={[
                  styles.chat,
                  {
                    backgroundColor: currentStyles.backgroundColor,
                  },
                ]}
                activeOpacity={1}>
                <Text
                  style={[
                    styles.chatText,
                    {
                      color: currentStyles.textColor,
                    },
                  ]}>
                  Chat
                </Text>

                <Chat phoneNumber={ticketDetails?.phone_no} />
              </TouchableOpacity>
            </TouchableOpacity>
          </Modal>
        </View>
      </KeyboardAwareScrollView>

      {(MoveModal || copyModal) && (
        <Pressable
          style={styles.arcsiteContainer}
          onPress={() => {
            setMoveModal(false);
            setCopyModal(false);
          }}>
          <Pressable
            style={[
              styles.modalView,
              { backgroundColor: currentStyles.backgroundColor, padding: 0 },
            ]}>
            <KeyboardAwareScrollView>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  padding: 15,
                }}>
                <Pressable
                  onPress={() => {
                    setMoveModal(false);
                    setCopyModal(false);
                  }}>
                  <Image
                    source={require('../assets/cancel.png')}
                    style={[
                      styles.cancelimg,
                      { tintColor: currentStyles.textColor },
                    ]}
                  />
                </Pressable>
                <Text
                  style={[
                    styles.modalText,
                    { marginLeft: 95, color: currentStyles.textColor },
                  ]}>
                  {copyModal ? 'Copy card' : 'Move card'}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: currentStyles.backgroundColor,
                  borderRadius: 6,
                }}>
                <View style={styles.MoveModallist}>
                  <Text style={styles.modalText}>Board</Text>
                  <Pressable
                    onPress={() => {
                      setShowSecondMovwModa(true);
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}>
                    <Text
                      style={[
                        styles.modalText,
                        {
                          color: '#B7B7B7',
                          fontWeight: '300',
                          fontSize: 16,
                        },
                      ]}>
                      {selectedList?.name}
                    </Text>
                    <Image
                      source={require('../assets/rightarrow.png')}
                      style={{ width: 7, height: 15 }}
                    />
                  </Pressable>
                </View>
                <View
                  style={[
                    styles.MoveModallist,
                    { paddingTop: 6, paddingBottom: 6 },
                  ]}>
                  <Text style={styles.modalText}>Column</Text>
                  <Pressable
                    onPress={() => setShowThirdModal(true)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                    }}>
                    <Text
                      style={[
                        styles.modalText,
                        {
                          color: '#B7B7B7',
                          // width: 110,
                          fontWeight: '300',
                          fontSize: 16,
                        },
                      ]}>
                      {selectedColumn?.name}
                    </Text>
                    <Image
                      source={require('../assets/rightarrow.png')}
                      style={{ width: 7, height: 15 }}
                    />
                  </Pressable>
                </View>
                {copyModal && (
                  <>
                    <View style={{ paddingHorizontal: 10, gap: 10 }}>
                      <View style={{ gap: 5 }}>
                        <Text
                          style={[
                            styles.appointLabel,
                            { color: currentStyles.textColor },
                          ]}>
                          Trip
                        </Text>
                        <TextInput
                          placeholder="Enter trip"
                          style={[
                            styles.appointInput,
                            {
                              borderColor: currentStyles.textColor,
                              color: currentStyles.textColor,
                              height: 35,
                            },
                          ]}
                          value={trip}
                          onChangeText={setTrip}
                          placeholderTextColor={currentStyles.textColor}
                        />
                      </View>
                      <View style={{ gap: 5 }}>
                        <Text
                          style={[
                            styles.appointLabel,
                            { color: currentStyles.textColor },
                          ]}>
                          Van
                        </Text>
                        <TextInput
                          placeholder="Enter van"
                          style={[
                            styles.appointInput,
                            {
                              borderColor: currentStyles.textColor,
                              color: currentStyles.textColor,
                              height: 35,
                            },
                          ]}
                          value={van}
                          onChangeText={setVan}
                          placeholderTextColor={currentStyles.textColor}
                        />
                      </View>
                      <View style={{ gap: 5 }}>
                        <Text
                          style={[
                            styles.appointLabel,
                            { color: currentStyles.textColor },
                          ]}>
                          Lead Installer
                        </Text>
                        <TextInput
                          placeholder="Enter installer"
                          style={[
                            styles.appointInput,
                            {
                              borderColor: currentStyles.textColor,
                              color: currentStyles.textColor,
                              height: 35,
                            },
                          ]}
                          value={installer}
                          onChangeText={setInstaller}
                          placeholderTextColor={currentStyles.textColor}
                        />
                      </View>
                      <View style={{ gap: 5 }}>
                        <Text
                          style={[
                            styles.appointLabel,
                            { color: currentStyles.textColor },
                          ]}>
                          Date:
                        </Text>
                        <TouchableOpacity
                          style={[
                            styles.appointInput,
                            {
                              height: 35,
                              justifyContent: 'center',
                              borderColor: currentStyles.textColor,
                              color: currentStyles.textColor,
                            },
                          ]}
                          onPress={() => activateDatePicker('copyDate')}>
                          <TextInput
                            value={dates['copyDate']?.toLocaleDateString(
                              'en-US',
                            )}
                            placeholder={dateFields[7].placeholder}
                            placeholderTextColor={currentStyles.textColor}
                            editable={false}
                            style={{ padding: 0, color: currentStyles.textColor }}
                          />
                        </TouchableOpacity>
                      </View>

                      <View style={{ gap: 5 }}>
                        <Text
                          style={[
                            styles.appointLabel,
                            { color: currentStyles.textColor },
                          ]}>
                          Reason
                        </Text>
                        <TextInput
                          placeholder="Enter reason"
                          style={[
                            styles.appointInput,
                            {
                              borderColor: currentStyles.textColor,
                              color: currentStyles.textColor,
                              height: 35,
                            },
                          ]}
                          value={reason}
                          onChangeText={setReason}
                          placeholderTextColor={currentStyles.textColor}
                        />
                      </View>
                    </View>
                  </>
                )}
                <View
                  style={{
                    width: '100%',
                    justifyContent: 'flex-end',
                    flexDirection: 'row',
                    padding: 10,
                    gap: 10,
                  }}>
                  <TouchableOpacity
                    onPress={() => {
                      setMoveModal(false);
                      setCopyModal(false);
                    }}
                    style={styles.Addfile}>
                    <Text style={styles.AddfileText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.Addfile} onPress={moveTicket} disabled={moveLoading}>
                    {moveLoading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.AddfileText}>Submit</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAwareScrollView>
          </Pressable>
        </Pressable>
      )}
      {showSecondMovwModa && (
        <Pressable
          style={styles.arcsiteContainer}
          onPress={() => setShowSecondMovwModa(!showSecondMovwModa)}>
          <Pressable
            style={[
              styles.modalView,

              {
                backgroundColor: currentStyles.backgroundColor,
                padding: 0,
                height: height * 0.5,
              },
            ]}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                padding: 15,
              }}>
              <Pressable onPress={() => setShowSecondMovwModa(false)}>
                <Image
                  source={require('../assets/arrow_back.png')}
                  style={[
                    styles.cancelimg,
                    { tintColor: currentStyles.textColor },
                  ]}
                />
              </Pressable>
              <Text
                style={[styles.modalText, { color: currentStyles.textColor }]}>
                {copyModal ? 'Copy card' : 'Move card'}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: currentStyles.backgroundColor,
                borderRadius: 6,
                height: height * 0.4,
              }}>
              <Text
                style={[
                  styles.modalText,
                  {
                    textAlign: 'left',
                    color: currentStyles.textColor,
                    paddingLeft: 15,
                  },
                ]}>
                SELECT BOARD
              </Text>
              <ScrollView>
                {boards?.map(list => (
                  <TouchableOpacity
                    key={list.id}
                    onPress={() => handlePress(list)}>
                    <View style={styles.MoveModallist}>
                      {/* <Text style={styles.modalText}>{list.name}</Text> */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View style={{ height: 15, width: 15, borderColor: '#ccc', borderWidth: 1, backgroundColor: list.color }}></View>
                        <Text style={styles.modalText}>{list.name}</Text>
                      </View>
                      {selectedList?.id === list?.id && (
                        <Image
                          source={require('../assets/tick.png')}
                          style={styles.cancelimg}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </Pressable>
        </Pressable>
      )}
      {showThirdModal && (
        <Pressable
          style={styles.arcsiteContainer}
          onPress={() => setShowThirdModal(!showThirdModal)}>
          <Pressable
            style={[
              styles.modalView,

              {
                backgroundColor: currentStyles.backgroundColor,
                padding: 0,
                height: height * 0.5,
              },
            ]}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                padding: 15,
              }}>
              <Pressable onPress={() => setShowThirdModal(false)}>
                <Image
                  source={require('../assets/arrow_back.png')}
                  style={[
                    styles.cancelimg,
                    { tintColor: currentStyles.textColor },
                  ]}
                />
              </Pressable>
              <Text
                style={[styles.modalText, { color: currentStyles.textColor }]}>
                {copyModal ? 'Copy card' : 'Move card'}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: currentStyles.backgroundColor,
                borderRadius: 6,
                height: height * 0.4,
              }}>
              <Text
                style={[
                  styles.modalText,
                  {
                    textAlign: 'left',
                    color: currentStyles.textColor,
                    paddingLeft: 15,
                  },
                ]}>
                SELECT COLUMN
              </Text>
              <ScrollView>
                {selectedList.columns?.map(column => (
                  <TouchableOpacity
                    key={column.id}
                    onPress={() => setSelectedColumn(column)}>
                    <View style={styles.MoveModallist}>
                      <Text style={styles.modalText}>{column.name}</Text>
                      {selectedColumn?.id === column?.id && (
                        <Image
                          source={require('../assets/tick.png')}
                          style={styles.cancelimg}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </Pressable>
        </Pressable>
      )}
      {arsiteModal && (
        <Pressable
          style={styles.arcsiteContainer}
          onPress={() => showArsiteModal(false)}>
          <Pressable
            style={{
              backgroundColor: currentStyles.backgroundColor,
              padding: 10,
              borderRadius: 20,
              gap: 10,
              paddingVertical: 20,
            }}>
            <Image
              resizeMode="contain"
              source={{ uri: attachmentDetails.png_url }}
              style={{ width: width * 0.9, minHeight: width * 0.9 }}
            />
            <TouchableOpacity
              style={[
                styles.downloadPDF,
                {
                  backgroundColor: currentStyles.textColor,
                },
              ]}
              disabled={pdfLoader}
              onPress={async () => {
                setPdfLoader(true);
                await downloadReport(
                  attachmentDetails?.pdf_url,
                  attachmentDetails?.name,
                );
                setPdfLoader(false);
              }}>
              {pdfLoader ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text
                    style={{
                      color: currentStyles.backgroundColor,
                      fontSize: 12,
                    }}>
                    Downloading...
                  </Text>
                  <ActivityIndicator
                    color={currentStyles.backgroundColor}
                    size={20}
                  />
                </View>
              ) : (
                <Text
                  style={{ color: currentStyles.backgroundColor, fontSize: 12 }}>
                  Download PDF
                </Text>
              )}
            </TouchableOpacity>
            <Dropdown
              padding={8}
              data={template}
              selectedItems={selectedTemplate}
              toggleSelection={toggleTemplate}
              primaryColor={currentStyles.backgroundColor}
              placeholder={'Select template'}
              textColor={currentStyles.textColor}
              title={'name'}
            />
            {templateLink && (
              <View style={{ gap: 10 }}>
                <Text
                  numberOfLines={2}
                  style={{ color: currentStyles.textColor, fontSize: 15 }}>
                  <Text
                    style={{ fontSize: 14, textDecorationLine: 'underline' }}
                    onPress={() => {
                      Clipboard.setString(templateLink);
                      Toast.show({
                        type: 'success',
                        text1: 'Success',
                        text2: 'Link copied',
                      });
                    }}>
                    {templateLink}
                  </Text>
                </Text>
                {generatedFileUrl && (
                  <TouchableOpacity
                    style={[
                      styles.eventBtn,
                      { 
                        backgroundColor: currentStyles.textColor,
                        paddingHorizontal: 15,
                        paddingVertical: 8,
                        alignSelf: 'flex-start'
                      },
                    ]}
                    onPress={() => onDownload(generatedFileUrl, generatedFileName)}>
                    <Text style={{ color: currentStyles.backgroundColor, fontSize: 14 }}>
                      Download File
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            <View style={styles.arcsiteBtnContainer}>
              <TouchableOpacity
                style={[
                  styles.eventBtn,
                  { backgroundColor: currentStyles.textColor },
                ]}
                onPress={generateLink}
                disabled={btnLoader}>
                {btnLoader ? (
                  <ActivityIndicator
                    size={20}
                    color={currentStyles.backgroundColor}
                  />
                ) : (
                  <Text style={{ color: currentStyles.backgroundColor }}>
                    Generate Link
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.eventBtn,
                  { backgroundColor: currentStyles.textColor },
                ]}
                disabled={exportLoader}
                onPress={onExport}>
                {exportLoader ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ color: currentStyles.backgroundColor }}>
                      Downloading...
                    </Text>
                    <ActivityIndicator
                      color={currentStyles.backgroundColor}
                      size={20}
                    />
                  </View>
                ) : (
                  <Text style={{ color: currentStyles.backgroundColor }}>
                    Export
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      )}
      {threadModal && (
        <Pressable style={styles.arcsiteContainer} onPress={handleThreadToggle}>
          <Pressable
            style={[
              styles.emailContainer,
              {
                paddingHorizontal: 10,
                backgroundColor: currentStyles.backgroundColor,
              },
            ]}>
            <ScrollView
              contentContainerStyle={{ gap: 20 }}
              showsVerticalScrollIndicator={false}>
              <Text
                style={[
                  styles.emailHeading,
                  {
                    color: currentStyles.textColor,
                  },
                ]}>
                Threads
              </Text>
              {ticketThread?.length > 0 ? (
                ticketThread.map((elem, index) => (
                  <Pressable
                    key={index}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                    onPress={() => {
                      setSelectedEmail(elem);
                      showEmailModal(true);
                    }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}>
                      <View
                        style={{
                          height: 45,
                          width: 45,
                          justifyContent: 'center',
                          alignItems: 'center',
                          backgroundColor: '#00133F',
                          borderRadius: 100,
                        }}>
                        <Text
                          style={{
                            color: '#fff',
                            textTransform: 'capitalize',
                          }}>
                          {elem.email.slice(0, 2)}
                        </Text>
                      </View>
                      <View>
                        <Text
                          style={{
                            color: currentStyles.textColor,
                          }}>
                          {elem.email}
                        </Text>
                        <Text
                          style={{
                            color: currentStyles.textColor,
                          }}>
                          {elem.message.slice(0, 5)}...
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={{
                        fontSize: 12,
                        color: currentStyles.textColor,
                        width: 100,
                      }}>
                      {elem.created_at}
                    </Text>
                  </Pressable>
                ))
              ) : (
                <Text style={{ color: currentStyles.textColor }}>No threads</Text>
              )}

              <View style={styles.emailBtnContainer}>
                <TouchableOpacity
                  style={[
                    styles.Addfile,
                    { backgroundColor: currentStyles.textColor, width: '40%' },
                  ]}
                  onPress={handleThreadToggle}>
                  <Text
                    style={[
                      styles.AddfileText,
                      { color: currentStyles.backgroundColor },
                    ]}>
                    Close
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.Addfile,
                    { backgroundColor: currentStyles.textColor, width: '40%' },
                  ]}
                  onPress={showEmail}>
                  <Text
                    style={[
                      styles.AddfileText,
                      { color: currentStyles.backgroundColor, width: 'auto' },
                    ]}>
                    New Email
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      )}
      {emailModal && (
        <View style={styles.arcsiteContainer}>
          <TouchableWithoutFeedback onPress={handleEmailClose}>
            <View style={styles.background} />
          </TouchableWithoutFeedback>
          <View
            style={[
              styles.emailContainer,

              {
                maxHeight: '85%',
                backgroundColor: currentStyles.backgroundColor,
              },
            ]}>
            <KeyboardAwareScrollView
              contentContainerStyle={{
                gap: 20,
              }}
              showsVerticalScrollIndicator={false}>
              <Text
                style={[
                  styles.emailHeading,
                  {
                    color: currentStyles.textColor,
                  },
                ]}>
                {selectedEmail ? 'Email' : 'Send Email'}
              </Text>
              <TouchableOpacity
                style={[
                  styles.emailInput,
                  {
                    height: 'auto',
                    borderColor: currentStyles.textColor,
                    flexWrap: 'wrap',
                    padding: 6,
                  },
                ]}
                activeOpacity={1}
                onPress={() => toRef.current.focus()}>
                <Text style={{ color: currentStyles.textColor }}>To: </Text>
                {toEmails.map((email, index) => (
                  <View
                    key={index}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: '#e0e0e0',
                      borderRadius: 15,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      margin: 4,
                    }}
                  >
                    <Text style={{ color: '#000' }}>{email}</Text>
                    <TouchableOpacity onPress={() => handleRemoveEmail(index)}>
                      <Text style={{ marginLeft: 6, color: 'red', fontWeight: 'bold' }}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TextInput
                  style={{
                    color: currentStyles.textColor,
                    flex: 1,
                    minWidth: 120,
                    padding: 4,
                  }}
                  placeholder="Enter email"
                  placeholderTextColor={currentStyles.textColor}
                  value={emailInput}
                  onChangeText={setEmailInput}
                  onSubmitEditing={handleAddEmail}
                  returnKeyType="done"
                  ref={toRef}
                />

                <TouchableOpacity onPress={handleAddEmail}>
                  <Text
                    style={[
                      styles.Addfile,
                      { backgroundColor: currentStyles.textColor, width: 60, textAlign: 'center', padding: 3 },
                    ]}
                  >
                    + Add
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.emailInput,
                  {
                    height: 'auto',
                    borderColor: currentStyles.textColor,
                    flexWrap: 'wrap',
                    padding: 6,
                  },
                ]}
                activeOpacity={1}
                onPress={() => ccRef.current.focus()}>
                {/* <Text>Cc: </Text> */}
                {ccEmails.map((email, index) => (
                  <View
                    key={index}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: '#e0e0e0',
                      borderRadius: 15,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      margin: 4,
                    }}>
                    <Text style={{ color: '#000' }}>{email}</Text>
                    <TouchableOpacity onPress={() => handleRemoveCcEmail(index)}>
                      <Text style={{ marginLeft: 6, color: 'red', fontWeight: 'bold' }}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TextInput
                  placeholder="Enter cc"
                  style={{ color: currentStyles.textColor, flex: 1, minWidth: 120, padding: 4 }}
                  placeholderTextColor={currentStyles.textColor}
                  value={ccInput}
                  onChangeText={setCcInput}
                  onSubmitEditing={handleAddCcEmail}
                  returnKeyType="done"
                  editable={!selectedEmail}
                  ref={ccRef}
                />
                <TouchableOpacity onPress={handleAddCcEmail}>
                  <Text
                    style={[
                      styles.Addfile,
                      {
                        backgroundColor: currentStyles.textColor,
                        width: 60,
                        textAlign: 'center',
                        padding: 3,
                      },
                    ]}>
                    + Add
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
              <TextInput
                placeholder="Subject"
                placeholderTextColor={currentStyles.textColor}
                style={[
                  styles.emailInput,
                  {
                    height: 30,
                    borderColor: currentStyles.textColor,
                    padding: 6,
                    color: currentStyles.textColor,
                  },
                ]}
                value={selectedEmail?.subject || subject}
                onChangeText={setSubject}
                editable={!selectedEmail}
              />
              <TextInput
                placeholder="Message"
                multiline
                placeholderTextColor={currentStyles.textColor}
                style={[
                  styles.emailInput,

                  {
                    padding: 6,
                    color: currentStyles.textColor,
                    borderColor: currentStyles.textColor,
                    minHeight: 150,
                    textAlignVertical: 'top',
                  },
                ]}
                value={selectedEmail?.message || emailMessage}
                editable={!selectedEmail}
                onChangeText={setEmailMessage}
              />
              <Text
                style={[
                  styles.signatureHeading,
                  {
                    color: currentStyles.textColor,
                  },
                ]}>
                Signature
              </Text>
              <TextInput
                placeholder="Signature Message"
                multiline
                placeholderTextColor={currentStyles.textColor}
                style={[
                  styles.emailInput,

                  {
                    padding: 6,
                    color: currentStyles.textColor,
                    borderColor: currentStyles.textColor,
                    minHeight: 100,
                    textAlignVertical: 'top',
                  },
                ]}
                value={selectedEmail?.signature_text || signatureMessage}
                editable={!selectedEmail}
                onChangeText={setSignatureMessage}
              />
              {signature && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-end',
                    gap: 10,
                  }}>
                  <Image
                    source={{ uri: signature }}
                    style={{ height: 100, width: 100 }}
                  />
                  {!selectedEmail && (
                    <Text
                      style={{ color: currentStyles.textColor }}
                      onPress={clearSignature}>
                      Clear
                    </Text>
                  )}
                </View>
              )}

              {!selectedEmail && (
                <Pressable
                  style={{
                    borderWidth: 1,
                    width: '40%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderColor: currentStyles.textColor,
                    padding: 8,
                    borderRadius: 10,
                  }}
                  onPress={uploadSignature}>
                  <Text
                    style={{
                      color: currentStyles.textColor,
                      fontSize: 13,
                      fontWeight: '600',
                    }}>
                    Upload Signature
                  </Text>
                </Pressable>
              )}
              {!selectedEmail && (
                <Pressable
                  style={{
                    borderWidth: 1,
                    width: '40%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderColor: currentStyles.textColor,
                    padding: 8,
                    borderRadius: 10,
                  }}
                  onPress={uploadEmailAttachments}>
                  <Text
                    style={{
                      color: currentStyles.textColor,
                      fontSize: 13,
                      fontWeight: '600',
                    }}>
                    Attach File
                  </Text>
                </Pressable>
              )}
              {emailAttachments.map((elem, index) => (
                <Pressable
                  key={index}
                  onPress={() => {
                    if (elem?.path) {
                      Linking.openURL(elem.path);
                    }
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                  <Text
                    style={{
                      color: currentStyles.textColor,
                    }}>
                    {elem.name}
                  </Text>
                  {!selectedEmail && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => onEmailAttachDel(index)}
                      style={[
                        styles.Watchbox,
                        { marginTop: 0, padding: 4, width: 35 },
                      ]}>
                      <Image
                        source={require('../assets/trash-2.png')}
                        style={[
                          styles.optionsimg,

                          {
                            width: 18,
                            height: 18,
                            tintColor: isDarkMode ? '#fff' : '#000',
                          },
                        ]}
                      />
                    </TouchableOpacity>
                  )}
                </Pressable>
              ))}

              <View style={styles.emailBtnContainer}>
                {!selectedEmail && (
                  <TouchableOpacity
                    style={[
                      styles.Addfile,
                      { backgroundColor: currentStyles.textColor, width: '40%' },
                    ]}
                    onPress={onEmailSubmit}
                    disabled={emailLoading}>
                    {emailLoading ? (
                      <ActivityIndicator
                        size={15}
                        color={currentStyles.backgroundColor}
                      />
                    ) : (
                      <Text
                        style={[
                          styles.AddfileText,
                          { color: currentStyles.backgroundColor },
                        ]}>
                        Submit
                      </Text>
                    )}
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[
                    styles.Addfile,
                    { backgroundColor: currentStyles.textColor, width: '40%' },
                  ]}
                  onPress={handleEmailClose}>
                  <Text
                    style={[
                      styles.AddfileText,
                      {
                        color: currentStyles.backgroundColor,
                        width: 'auto',
                      },
                    ]}>
                    {selectedEmail ? 'Close' : 'Cancel'}
                  </Text>
                </TouchableOpacity>
              </View>
            </KeyboardAwareScrollView>
          </View>
        </View>
      )}
      {draftEmailModal && (
        <View style={styles.arcsiteContainer}>
          <TouchableWithoutFeedback onPress={() => setDraftEmailModal(false)}>
            <View style={styles.background} />
          </TouchableWithoutFeedback>

          <View
            style={[
              styles.emailContainer,
              {
                maxHeight: '85%',
                backgroundColor: currentStyles.backgroundColor,
              },
            ]}>
            <KeyboardAwareScrollView contentContainerStyle={{ gap: 20 }} showsVerticalScrollIndicator={false}>
              <Text style={[styles.emailHeading, { color: currentStyles.textColor }]}>
                Draft Email
              </Text>

              <TouchableOpacity
                style={[styles.emailInput, { height: 'auto', borderColor: currentStyles.textColor, flexWrap: 'wrap', padding: 6 }]}
                activeOpacity={1}
                onPress={() => toRef.current.focus()}>
                <Text style={{ color: currentStyles.textColor }}>To: </Text>
                {toEmails.map((email, index) => (
                  <View key={index} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#e0e0e0', borderRadius: 15, paddingHorizontal: 10, paddingVertical: 4, margin: 4 }}>
                    <Text style={{ color: '#000' }}>{email}</Text>
                    <TouchableOpacity onPress={() => handleRemoveEmail(index)}>
                      <Text style={{ marginLeft: 6, color: 'red', fontWeight: 'bold' }}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TextInput
                  style={{ color: currentStyles.textColor, flex: 1, minWidth: 120, padding: 4 }}
                  placeholder="Enter email"
                  placeholderTextColor={currentStyles.textColor}
                  value={emailInput}
                  onChangeText={setEmailInput}
                  onSubmitEditing={handleAddEmail}
                  returnKeyType="done"
                  ref={toRef}
                />
                <TouchableOpacity onPress={handleAddEmail}>
                  <Text style={[styles.Addfile, { backgroundColor: currentStyles.textColor, width: 60, textAlign: 'center', padding: 3 }]}>
                    + Add
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.emailInput, { height: 'auto', borderColor: currentStyles.textColor, flexWrap: 'wrap', padding: 6 }]}
                activeOpacity={1}
                onPress={() => ccRef.current.focus()}>
                {ccEmails.map((email, index) => (
                  <View key={index} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#e0e0e0', borderRadius: 15, paddingHorizontal: 10, paddingVertical: 4, margin: 4 }}>
                    <Text style={{ color: '#000' }}>{email}</Text>
                    <TouchableOpacity onPress={() => handleRemoveCcEmail(index)}>
                      <Text style={{ marginLeft: 6, color: 'red', fontWeight: 'bold' }}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TextInput
                  placeholder="Enter cc"
                  style={{ color: currentStyles.textColor, flex: 1, minWidth: 120, padding: 4 }}
                  placeholderTextColor={currentStyles.textColor}
                  value={ccInput}
                  onChangeText={setCcInput}
                  onSubmitEditing={handleAddCcEmail}
                  returnKeyType="done"
                  ref={ccRef}
                />
                <TouchableOpacity onPress={handleAddCcEmail}>
                  <Text style={[styles.Addfile, { backgroundColor: currentStyles.textColor, width: 60, textAlign: 'center', padding: 3 }]}>
                    + Add
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>

              <TextInput
                placeholder="Subject"
                placeholderTextColor={currentStyles.textColor}
                style={[styles.emailInput, { height: 30, borderColor: currentStyles.textColor, padding: 6, color: currentStyles.textColor }]}
                value={subject}
                onChangeText={setSubject}
              />

              <TextInput
                placeholder="API Response"
                multiline
                placeholderTextColor={currentStyles.textColor}
                style={[
                  styles.emailInput,
                  {
                    padding: 6,
                    color: currentStyles.textColor,
                    borderColor: currentStyles.textColor,
                    minHeight: 150,
                    textAlignVertical: 'top',
                  },
                ]}
                value={responseMessage}
                editable={false}
              />


              <Text style={[styles.signatureHeading, { color: currentStyles.textColor }]}>Signature</Text>
              <TextInput
                placeholder="Signature Message"
                multiline
                placeholderTextColor={currentStyles.textColor}
                style={[styles.emailInput, { padding: 6, color: currentStyles.textColor, borderColor: currentStyles.textColor, minHeight: 100, textAlignVertical: 'top' }]}
                value={signatureMessage}
                onChangeText={setSignatureMessage}
              />

              {signature && (
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
                  <Image source={{ uri: signature }} style={{ height: 100, width: 100 }} />
                  <Text style={{ color: currentStyles.textColor }} onPress={clearSignature}>Clear</Text>
                </View>
              )}

              <Pressable
                style={{
                  borderWidth: 1,
                  width: '40%',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderColor: currentStyles.textColor,
                  padding: 8,
                  borderRadius: 10,
                }}
                onPress={uploadSignature}>
                <Text style={{ color: currentStyles.textColor, fontSize: 13, fontWeight: '600' }}>
                  Upload Signature
                </Text>
              </Pressable>

              <Pressable
                style={{
                  borderWidth: 1,
                  width: '40%',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderColor: currentStyles.textColor,
                  padding: 8,
                  borderRadius: 10,
                }}
                onPress={uploadEmailAttachments}>
                <Text style={{ color: currentStyles.textColor, fontSize: 13, fontWeight: '600' }}>
                  Attach File
                </Text>
              </Pressable>

              {emailAttachments.map((elem, index) => (
                <Pressable
                  key={index}
                  onPress={() => elem?.path && Linking.openURL(elem.path)}
                  style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: currentStyles.textColor }}>{elem.name}</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onEmailAttachDel(index)}
                    style={[styles.Watchbox, { marginTop: 0, padding: 4, width: 35 }]}>
                    <Image
                      source={require('../assets/trash-2.png')}
                      style={[styles.optionsimg, { width: 18, height: 18, tintColor: isDarkMode ? '#fff' : '#000' }]}
                    />
                  </TouchableOpacity>
                </Pressable>
              ))}

              <View style={styles.emailBtnContainer}>
                <TouchableOpacity
                  style={[styles.Addfile, { backgroundColor: currentStyles.textColor, width: '40%' }]}
                  onPress={onEmailSubmit}
                  disabled={emailLoading}>
                  {emailLoading ? (
                    <ActivityIndicator size={15} color={currentStyles.backgroundColor} />
                  ) : (
                    <Text style={[styles.AddfileText, { color: currentStyles.backgroundColor }]}>
                      Save Draft
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.Addfile, { backgroundColor: currentStyles.textColor, width: '40%' }]}
                  onPress={() => setDraftEmailModal(false)}>
                  <Text style={[styles.AddfileText, { color: currentStyles.backgroundColor }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </KeyboardAwareScrollView>
          </View>
        </View>
      )}

      {appointmentModal && (
        <View style={styles.eventRoot}>
          <TouchableWithoutFeedback onPress={handleAppointModalClose}>
            <View style={styles.background} />
          </TouchableWithoutFeedback>

          <View
            style={[
              styles.appointmentContainer,
              { backgroundColor: currentStyles.backgroundColor },
            ]}>
            <KeyboardAwareScrollView
              contentContainerStyle={{ gap: 15 }}
              showsVerticalScrollIndicator={false}>
              <View style={{ gap: 5 }}>
                <Text
                  style={[
                    styles.appointLabel,
                    { color: currentStyles.textColor },
                  ]}>
                  Ticket Number:
                </Text>
                <TextInput
                  placeholder="Enter ticket number"
                  placeholderTextColor={currentStyles.textColor}
                  style={[
                    styles.appointInput,
                    {
                      borderColor: currentStyles.textColor,
                      color: currentStyles.textColor,
                    },
                  ]}
                  value={ticketNumber}
                  editable={false}
                />
              </View>
              <View style={{ gap: 5 }}>
                <Text
                  style={[
                    styles.appointLabel,
                    { color: currentStyles.textColor },
                  ]}>
                  Date:
                </Text>
                <TouchableOpacity
                  style={[
                    styles.appointInput,
                    {
                      borderColor: currentStyles.textColor,
                      color: currentStyles.textColor,
                    },
                  ]}
                  onPress={() => {
                    setActiveDateField('appointmentDate');
                    setShowDatePicker(true);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ color: currentStyles.textColor, padding: 0 }}>
                    {appointmentDates['appointmentDate']
                      ? appointmentDates['appointmentDate'].toLocaleDateString('en-US')
                      : 'Select date'}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={{ gap: 5 }}>
                <Text
                  style={[
                    styles.appointLabel,
                    { color: currentStyles.textColor },
                  ]}>
                  Start Time:
                </Text>
                <TouchableOpacity
                  style={[
                    styles.appointInput,
                    {
                      borderColor: currentStyles.textColor,
                      color: currentStyles.textColor,
                    },
                  ]}
                  onPress={() => {
                    setActiveDateField('startTime');
                    setShowDatePicker(true);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ color: currentStyles.textColor, padding: 0 }}>
                    {appointmentDates['startTime']
                      ? appointmentDates['startTime'].toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hourCycle: 'h23',
                      })
                      : 'Select start time'}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={{ gap: 5 }}>
                <Text
                  style={[
                    styles.appointLabel,
                    { color: currentStyles.textColor },
                  ]}>
                  End Time:
                </Text>
                <TouchableOpacity
                  style={[
                    styles.appointInput,
                    {
                      borderColor: currentStyles.textColor,
                      color: currentStyles.textColor,
                    },
                  ]}
                  onPress={() => {
                    setActiveDateField('endTime');
                    setShowDatePicker(true);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ color: currentStyles.textColor, padding: 0 }}>
                    {appointmentDates['endTime']
                      ? appointmentDates['endTime'].toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hourCycle: 'h23',
                      })
                      : 'Select end time'}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={{ gap: 5 }}>
                <Text
                  style={[
                    styles.appointLabel,
                    { color: currentStyles.textColor },
                  ]}>
                  Estimator
                </Text>

                <Dropdown
                  padding={7}
                  data={appointmentSalespersonListFormatted}
                  selectedItems={appointmentSalesPerson}
                  toggleSelection={handleAppointmentSalespersonSelect}
                  primaryColor={currentStyles.backgroundColor}
                  placeholder={'Select salesperson'}
                  textColor={currentStyles.textColor}
                  title={'name'}
                  onOpen={handleSalespersonDropdownClick}
                />
              </View>
              <View style={{ gap: 5 }}>
                <Text
                  style={[
                    styles.appointLabel,
                    { color: currentStyles.textColor },
                  ]}>
                  Bouncie Vehicle
                </Text>

                <Dropdown
                  padding={7}
                  data={appointmentBouncieVehicles}
                  selectedItems={appointmentBouncieItems}
                  toggleSelection={toggleAppointmentBouncieSelection}
                  primaryColor={currentStyles.backgroundColor}
                  title={'nick_name'}
                  placeholder={'Select Bouncie vehicle'}
                  textColor={currentStyles.textColor}
                  noDataText="No vehicles available"
                />
              </View>
              <View style={{ gap: 5 }}>
                <Text
                  style={[
                    styles.appointLabel,
                    { color: currentStyles.textColor },
                  ]}>
                  Appointment type *:
                </Text>
                <Dropdown
                  padding={7}
                  data={appointmentTypes}
                  selectedItems={selectedAppointmentType}
                  toggleSelection={item => setSelectedAppointmentType([item])}
                  primaryColor={currentStyles.backgroundColor}
                  placeholder={'Select appointment type'}
                  textColor={currentStyles.textColor}
                  title={'name'}
                />
              </View>
            </KeyboardAwareScrollView>
            <TouchableOpacity
              style={[
                styles.eventBtn,
                { backgroundColor: currentStyles.textColor },
                isSubmitting && { opacity: 0.7 }
              ]}
              onPress={onSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color={currentStyles.backgroundColor} />
              ) : (
                <Text style={{ color: currentStyles.backgroundColor }}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
      {imageSettingModal && (
        <Pressable style={styles.eventRoot} onPress={imageSetting}>
          <Pressable
            style={[
              styles.imageSettingModal,
              {
                backgroundColor: currentStyles.backgroundColor,
                borderColor: currentStyles.textColor,
              },
            ]}>
            <TouchableOpacity
              style={[
                styles.imageSettingElem,
                {
                  borderBottomWidth: 1,
                  borderBottomColor: '#ccc',
                },
              ]}
              onPress={makeCoverImage}>
              <Text style={{ color: currentStyles.textColor }}>
                Make Cover Image
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.imageSettingElem,
                {
                  borderBottomWidth: 1,
                  borderBottomColor: '#ccc',
                },
              ]}
              onPress={() => onDelete(imageSelected.id)}>
              <Text style={{ color: 'red' }}>Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onShare(imageSelected.s3_url)}
              style={styles.imageSettingElem}>
              <Text style={{ color: currentStyles.textColor }}>Share</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      )}
      {showImageCarousel && (
        <ImageCarousel
          showImageCarousel={showImageCarousel}
          setShowImageCarousel={setShowImageCarousel}
          images={images}
          imageSelected={imageSelected}
          setImageSelected={setImageSelected}
          currentStyles={currentStyles}
          dateOptions={dateOptions}
        />
      )}
      {showInvoice && (
        <InvoiceModal
          setShowInvoice={setShowInvoice}
          data={{
            customerName: ticketDetails?.contracter || ticketDetails?.hO,
            email: ticketDetails?.email,
            phoneNumber: ticketDetails?.phone_no,
            id: ticketDetails?.id,
          }}
          images={images}
        />
      )}

      {showArcsiteInvoice && (
        <InvoiceModal
          setShowInvoice={setShowArcsiteInvoice}
          data={{
            customerName: ticketDetails?.contracter || ticketDetails?.hO,
            email: ticketDetails?.email,
            phoneNumber: ticketDetails?.phone_no,
            id: ticketDetails?.id,
          }}
          isArcsite
          images={images}
        />
      )}
      {showViewInvoice && (
        <ViewInvoice
          setShowInvoice={setShowViewInvoice}
          id={ticketDetails?.id}
          onDuplicateInvoice={handleDuplicate}
        />
      )}

      {showDuplicateInvoice && (
        <InvoiceModal
          setShowInvoice={setShowDuplicateInvoice}
          data={duplicateData}
          images={images}
        />
      )}
      {showDatePicker && (
        <DatePicker
          dates={
            activeDateField === 'appointmentDate' || 
            activeDateField === 'startTime' || 
            activeDateField === 'endTime'
              ? appointmentDates
              : dates
          }
          mode={
            activeDateField == 'startTime' || activeDateField === 'endTime'
              ? 'time'
              : 'date'
          }
          activeDateField={activeDateField}
          setShowDatePicker={setShowDatePicker}
          setDates={
            activeDateField === 'appointmentDate' || 
            activeDateField === 'startTime' || 
            activeDateField === 'endTime'
              ? setAppointmentDates
              : setDates
          }
        />
      )}
      {showConfirmationModal && (
        <ConfirmationModal
          loading={loading}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={confirmationAction === 'select' ? activeDrawing : handleDeselectDrawing}
          text={confirmationAction === 'select' 
            ? `Are you sure you want to make this attachment as active`
            : `Are you sure you want to deselect this attachment?`
          }
          isDarkMode={isDarkMode}
        />
      )}
      {modalVisible && (
        <View style={styles.eventRoot}>
          <TouchableWithoutFeedback
            onPress={() => setModalVisible(!modalVisible)}>
            <View style={styles.background} />
          </TouchableWithoutFeedback>
          <View
            style={[
              styles.modalView,
              {
                maxHeight: '80%',
                backgroundColor: currentStyles.backgroundColor,
              },
            ]}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
              <Pressable onPress={() => setModalVisible(!modalVisible)}>
                <Image
                  source={require('../assets/cancel.png')}
                  style={[
                    styles.cancelimg,
                    { tintColor: currentStyles.textColor },
                  ]}
                />
              </Pressable>
              <Text
                style={[styles.modalText, { color: currentStyles.textColor }]}>
                Labels
              </Text>
              <Pressable
                onPress={() => setSecondModalVisible(!secondModalVisible)}>
                <Image
                  source={require('../assets/Plus.png')}
                  style={[
                    styles.cancelimg,
                    { tintColor: currentStyles.textColor },
                  ]}
                />
              </Pressable>
            </View>

            <LabelsComponent
              data={labels}
              currentStyles={currentStyles}
              getBoardDetails={getBoardDetails}
              ticketid={ticketDetails?.id}
              getBoardLabels={getBoardLabels}
            />
          </View>
        </View>
      )}
      {secondModalVisible && (
        <Pressable
          style={styles.eventRoot}
          onPress={() => setSecondModalVisible(!secondModalVisible)}>
          <Pressable
            style={[
              styles.modalView,
              { backgroundColor: currentStyles.backgroundColor },
            ]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Pressable onPress={() => setSecondModalVisible(false)}>
                <Image
                  source={require('../assets/cancel.png')}
                  style={[
                    styles.cancelimg,
                    { tintColor: currentStyles.textColor },
                  ]}
                />
              </Pressable>
              <Text
                style={[
                  styles.modalText,
                  {
                    textAlign: 'center',
                    marginLeft: 110,
                    color: currentStyles.textColor,
                  },
                ]}>
                Add Labels
              </Text>
            </View>
            <AddLabels
              id={ticketDetails?.id}
              currentStyles={currentStyles}
              onClose={() => setSecondModalVisible(!secondModalVisible)}
              board_id={ticketDetails.board_id}
              getTicketDetails={getBoardLabels}
            />
          </Pressable>
        </Pressable>
      )}
      <Toast topOffset={60} />
      <UploadProgressToast
        progress={uploadProgress}
        visible={imageLoader || loading}
        label={uploadMessage}
        currentStyles={currentStyles}
      />
      <PDFViewer
        visible={showPDF}
        onClose={() => setShowPDF(false)}
        source={pdfUrl}
        currentStyles={currentStyles}
      />
      {showPasteModal && pastedFiles.length > 0 && (
        <Modal
          visible={showPasteModal}
          transparent
          animationType="fade"
          onRequestClose={() => { setShowPasteModal(false); setPastedFiles([]); }}>
          <View style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <View style={[styles.modalView, { alignItems: 'center', justifyContent: 'center' }]}>
              <Text style={{ color: currentStyles.textColor, fontSize: 16, marginBottom: 10 }}>Pasted File Preview</Text>
              {pastedFiles.map((file, idx) => (
                file.type.startsWith('image/') ? (
                  <Image
                    key={idx}
                    source={{ uri: file.uri }}
                    style={{ width: 200, height: 200, marginBottom: 20, borderRadius: 10 }}
                    resizeMode="contain"
                  />
                ) : (
                  <Text key={idx} style={{ color: currentStyles.textColor }}>{file.name}</Text>
                )
              ))}
              <View style={{ flexDirection: 'row', gap: 20 }}>
                <TouchableOpacity
                  style={[styles.Addfile, { backgroundColor: '#ccc', textAlign: "center" }]}
                  onPress={() => { setShowPasteModal(false); setPastedFiles([]); }}>
                  <Text style={{ color: '#333', textAlign: "center" }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.Addfile, { textAlign: "center" }]}
                  onPress={async () => {
                    // Upload all pasted files
                    setImageLoader(true);
                    const formData = new FormData();
                    pastedFiles.forEach((file, idx) => {
                      formData.append('attachments[]', {
                        uri: file.uri,
                        type: file.type,
                        name: file.name || `pasted_file_${idx}`,
                      });
                    });
                    try {
                      const response = await axios.post(
                        `${BASE_URL}/add-attachment/${ticketDetails.id}`,
                        formData,
                        {
                          headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'multipart/form-data',
                          },
                          onUploadProgress: progressEvent => {
                            const percent = Math.round(
                              (progressEvent.loaded * 100) / progressEvent.total,
                            );
                            if (percent === 100) {
                              setUploadMessage('Processing on server...');
                            }
                            setUploadProgress(percent);
                          },
                        },
                      );
                      setImageLoader(false);
                      setUploadMessage('Uploading...');
                      setShowPasteModal(false);
                      setPastedFiles([]);
                      Toast.show({
                        type: 'success',
                        text1: 'Success',
                        text2: 'File(s) have been uploaded',
                      });
                      getTicketDetails();
                    } catch (error) {
                      setImageLoader(false);
                      Toast.show({
                        type: 'error',
                        text1: 'Failed',
                        text2: 'Failed to upload pasted file(s)',
                      });
                    }
                  }}>
                  <Text style={{ color: '#fff', textAlign: "center" }}>Upload</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
      {showExportPDFModal && (
        <PDFViewer
          visible={showExportPDFModal}
          onClose={() => setShowExportPDFModal(false)}
          source={exportedPDFUrl}
          fileName={exportedPDFFileName}
          currentStyles={currentStyles}
        />
      )}
      {isUpdating && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
        }}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: '#fff', marginTop: 10, fontWeight: 'bold', fontSize: 18 }}>Updating...</Text>
        </View>
      )}
    </>
  );
};
const styles = StyleSheet.create({
  headerImage: {
    width: '100%',
    height: 200,
  },
  nav: {
    width: 30,
    height: 30,
    borderColor: '#000',
  },
  MoveModallist: {
    backgroundColor: '#29314B',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    margin: 10,
    padding: 13,
    justifyContent: 'space-between',
  },
  MoveButton: {
    padding: 10,
    backgroundColor: '#00133F',
    width: 100,
    borderRadius: 6,
    textAlign: 'center',
  },
  emailBtnContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-around',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    margin: 20,
    backgroundColor: '#181D33',
    borderRadius: 20,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '95%',
  },
  emailContainer: {
    width: width * 0.95,
    padding: 20,
    borderRadius: 10,
  },
  emailHeading: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
  },
  buttonClose: {
    backgroundColor: '#2196F3',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalText: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 18,
  },
  cancelimg: {
    width: 25,
    height: 25,
  },
  blurBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  move: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactimg: {
    width: 50,
    height: 50,
  },
  movetext: {
    marginLeft: 10,
    fontSize: 18,
    color: '#000',
  },
  ticketDetailContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
    gap: 5,
  },
  container: {
    backgroundColor: '#181D33',
    padding: 15,
  },
  headerContainer: {
    backgroundColor: '#00133F',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    justifyContent: 'space-around',
    gap: 10,
  },
  headerText: {
    color: '#fff',
    fontSize: width * 0.05,
    right: 10,
    textAlign: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 20,
    marginTop: 8,
    marginBottom: 8,
  },
  eyeIcon: {
    width: 18,
    height: 15,
  },
  Watchbox: {
    width: 75,
    borderWidth: 1,
    borderColor: '#ccc',
    flexDirection: 'row',
    gap: 6,
    padding: 8,
    borderRadius: 6,
    justifyContent: 'center',
  },
  WatchboxText: {
    color: '#fff',
    fontSize: 12,
  },
  buttonCantainer: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  DescriptionImg: {
    width: 20,
    height: 15,
  },
  emailInput: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 5,

  },
  Descriptiontitle: {
    fontSize: 20,
    color: '#fff',
  },
  DescriptionText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '300',
    paddingLeft: 30,
    lineHeight: 25,
  },
  attachimg: {
    width: 20,
    height: 35,
  },
  AttachmentCantainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-between',
  },
  feedbacktext: {
    fontSize: 12,
    color: '#006EAC',
    fontWeight: '300',
  },
  feedbackimg: {
    width: 20,
    height: 20,
  },
  feedbackCantainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  FilesCantainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    justifyContent: 'space-between',
    marginTop: 12,
  },
  FilesBox: {
    backgroundColor: '#00133F',
    padding: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    // width: 100,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  FilesBoxText: {
    fontSize: 12,
    color: '#fff',
    flexShrink: 1,
  },
  FilesBoxImg: {
    width: 20,
    height: 20,
  },
  optionsimg: {
    width: 20,
    height: 20,
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  textArea: {
    height: 40,
    justifyContent: 'flex-start',
    textAlignVertical: 'top',
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
    width: '75%',
    color: '#fff',
    fontWeight: '300',
  },
  ProfileName: {
    // width:50,
    backgroundColor: '#00133F',
    padding: 10,
    borderRadius: 100,
  },
  ProfileText: {
    color: '#FFF',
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
    padding: 8,
    borderRadius: 6,
    fontWeight: '300',
  },
  Addfile: {
    backgroundColor: '#00133F',
    width: 100,
    padding: 10,
    borderRadius: 10,
  },
  AddfileText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
  move: {
    height: 40,
    justifyContent: 'flex-start',
    textAlignVertical: 'top',
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 10,
    borderRadius: 6,
    width: '100%',
    color: '#fff',
    flexDirection: 'row',
    marginTop: 15,
  },
  contactimg: {
    width: 14,
    height: 18,
    marginRight: 10,
  },
  movetext: {
    color: '#fff',
    fontWeight: '300',
  },
  DateTimePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    color: '#fff',
    height: Platform.OS === 'ios' ? 35 : 'auto',
    borderColor: '#ccc',
    borderRadius: 6,
    justifyContent: 'space-between',
    paddingLeft: 10,
    paddingRight: 10,
  },
  addFileBtnContainer: {
    width: '100%',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    marginTop: 10,
    gap: 20,
  },
  conversationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  chat: {
    width: width * 0.8,
    height: height * 0.6,
    justifyContent: 'center',
    borderRadius: 20,
  },
  chatText: {
    fontSize: 20,
    textAlign: 'center',
    fontWeight: '600',
    marginVertical: 10,
  },
  arcsiteContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arcsiteBtnContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  downloadPDF: {
    padding: 15,
    borderRadius: 50,
    alignSelf: 'flex-end',
  },

  // Appointment Modal styles

  eventRoot: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  appointmentContainer: {
    height: '70%',
    width: width * 0.9,
    backgroundColor: '#52B2BF',
    borderColor: '#000',
    borderRadius: 10,
    padding: width * 0.04,
    paddingTop: '8%',
    gap: 10,
  },
  appointLabel: {
    color: '#fff',
  },
  appointInput: {
    borderWidth: 1,
    borderColor: '#fff',
    padding: 2,
    height: 30,
    justifyContent: 'center',
    borderRadius: 5,
    paddingHorizontal: 10,
    color: '#fff',
  },
  eventBtn: {
    backgroundColor: '#fff',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  imageSettingIcon: {
    backgroundColor: '#fff',
    position: 'absolute',
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    width: 20,
  },
  imageSettingModal: {
    width: width * 0.8,
    borderWidth: 1,
  },
  imageSettingElem: {
    padding: 10,
  },
  signatureHeading: {
    fontSize: 20,
    fontWeight: '600',
  },
  datePickerRoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateConfirmBtn: {
    alignSelf: 'flex-end',
    width: 100,
    textAlign: 'center',
    fontSize: 20,
    paddingVertical: 10,
    marginTop: -20,
    color: '#181D33',
  },

  background: {
    ...StyleSheet.absoluteFillObject,
  },
  btnContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'center',
    marginVertical: 10,
  },
});

export default TicketDetails;
