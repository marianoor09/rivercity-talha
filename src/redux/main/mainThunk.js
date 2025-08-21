import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../api/ApiServer';

const errorMessage = err => {
  return err?.response?.data || 'An unexpected error occurred';
};
export const loginUser = createAsyncThunk(
  'auth/login',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.login(userData);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const registerUser = createAsyncThunk(
  'auth/login',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.register(userData);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const updateBoardTicket = createAsyncThunk(
  'auth/updateBoardTicket',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.updateBoardTicket(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getDetails = createAsyncThunk(
  'auth/getDetails',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.getDetails(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const updateUser = createAsyncThunk(
  'auth/updateUser',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.updateUser(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const generateReportForBoard = createAsyncThunk(
  'auth/generateReportForBoard',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.generateReportForBoard(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const userSettingUpdate = createAsyncThunk(
  'auth/userSettingUpdate',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.userSettingUpdate(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getAllRoles = createAsyncThunk(
  'auth/getAllRoles',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getAllRoles();
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const userRoleManagement = createAsyncThunk(
  'auth/userRoleManagement',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.userRoleManagement(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const switchRole = createAsyncThunk(
  'auth/switchRole',
  async (roleId, { rejectWithValue, getState }) => {
    try {
      const response = await api.switchRole(getState, roleId);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchUserDetails = createAsyncThunk(
  'auth/fetchUserDetails',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchUserDetails(getState);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchAllBoards = createAsyncThunk(
  'auth/fetchAllBoards',
  async (params, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchAllBoards(getState, params);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const toggleArchive = createAsyncThunk(
  'auth/toggleArchive',
  async (params, { rejectWithValue, getState }) => {
    try {
      const response = await api.toggleArchive(getState, params);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getTicketColumns = createAsyncThunk(
  'auth/getTicketColumns',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.getTicketColumns(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const updateColumnName = createAsyncThunk(
  'auth/updateColumnName',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.updateColumnName(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const deleteColumn = createAsyncThunk(
  'auth/deleteColumn',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.deleteColumn(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const deleteTicket = createAsyncThunk(
  'auth/deleteTicket',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.deleteTicket(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const deleteAppointment = createAsyncThunk(
  'auth/deleteAppointment',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.deleteAppointment(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getCustomFields = createAsyncThunk(
  'auth/getCustomFields',
  async (params, { rejectWithValue, getState }) => {
    try {
      const response = await api.getCustomFields(getState, params);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getTicketChartData = createAsyncThunk(
  'auth/getTicketChartData',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.getTicketChartData(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getAllReportTemplate = createAsyncThunk(
  'auth/getAllReportTemplate',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.getAllReportTemplate(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getAllFields = createAsyncThunk(
  'auth/getAllFields',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.getAllFields(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getCardFields = createAsyncThunk(
  'auth/getCardFields',
  async (params, { rejectWithValue, getState }) => {
    try {
      const response = await api.getCardFields(getState, params);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const sendMessage = createAsyncThunk(
  'auth/sendMessage',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.sendMessage(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getMessages = createAsyncThunk(
  'auth/getMessages',
  async (phoneNumber, { rejectWithValue, getState }) => {
    try {
      const response = await api.getMessages(getState, phoneNumber);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getTicketComments = createAsyncThunk(
  'auth/getTicketComments',
  async (params, { rejectWithValue, getState }) => {
    try {
      const response = await api.getTicketComments(getState, params);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getTicketColumnForCard = createAsyncThunk(
  'auth/getTicketColumnForCard',
  async (params, { rejectWithValue, getState }) => {
    try {
      const response = await api.getTicketColumnForCard(getState, params);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchBoardDetails = createAsyncThunk(
  'auth/fetchBoardDetails',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchBoardDetails(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchInvoiceData = createAsyncThunk(
  'auth/fetchInvoiceData',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchInvoiceData(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const loadMoreTicket = createAsyncThunk(
  'auth/loadMoreTicket',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.loadMoreTicket(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const addActivityOnTicket = createAsyncThunk(
  'auth/addActivityOnTicket',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.addActivityOnTicket(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const moveTicket = createAsyncThunk(
  'auth/moveTicket',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.moveTicket(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchAllMembers = createAsyncThunk(
  'auth/fetchAllMembers',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchAllMembers(getState);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchAllSalesMembers = createAsyncThunk(
  'auth/fetchAllSalesMembers',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchAllSalesMembers(getState);
      console.log('all member', response)
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchAllVehicles = createAsyncThunk(
  'auth/fetchAllVehicles',
  async (token, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchAllVehicles(getState, token);
      return response;
    } catch (error) {
      console.log("this is all vehicles error", error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getAllVehicles = createAsyncThunk(
  'auth/getAllVehicles',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await api.getAllVehicles(getState);
      // console.log('all vehicle',response)
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const assignVehicle = createAsyncThunk(
  'auth/assignVehicle',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.assignVehicle(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchAllColumns = createAsyncThunk(
  'auth/fetchAllColumns',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchAllColumns(getState);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchBouncieToken = createAsyncThunk(
  'auth/fetchBouncieToken',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchBouncieToken(getState);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const addMembersToBoard = createAsyncThunk(
  'auth/addMembersToBoard',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.addMembersToBoard(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const createNewBoard = createAsyncThunk(
  'auth/createNewBoard',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.createNewBoard(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const createBoardTicket = createAsyncThunk(
  'auth/createBoardTicket',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.createBoardTicket(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const sendInvoiceEmail = createAsyncThunk(
  'auth/sendInvoiceEmail',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.sendInvoiceEmail(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const moveTicketToBoard = createAsyncThunk(
  'auth/moveTicketToBoard',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.moveTicketToBoard(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const copyTicketToBoard = createAsyncThunk(
  'auth/copyTicketToBoard',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.copyTicketToBoard(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const toggleVetted = createAsyncThunk(
  'auth/toggleVetted',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.toggleVetted(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const sendNiceJob = createAsyncThunk(
  'auth/sendNiceJob',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.sendNiceJob(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const assignTicketToMember = createAsyncThunk(
  'auth/assignTicketToMember',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.assignTicketToMember(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const createAppointment = createAsyncThunk(
  'auth/createAppointment',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.createAppointment(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const addColumnsToBoard = createAsyncThunk(
  'auth/addColumnsToBoard',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.addColumnsToBoard(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchBoardLabels = createAsyncThunk(
  'auth/fetchBoardLabels',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchBoardLabels(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const editAppointment = createAsyncThunk(
  'auth/editAppointment',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.editAppointment(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getAppointments = createAsyncThunk(
  'auth/getAppointments',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await api.getAppointments(getState);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchTicketDetails = createAsyncThunk(
  'auth/fetchTicketDetails',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchTicketDetails(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchArcsiteAttachments = createAsyncThunk(
  'auth/fetchArcsiteAttachments',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchArcsiteAttachments(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const activateDrawing = createAsyncThunk(
  'auth/activateDrawing',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.activateDrawing(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const deselectDrawing = createAsyncThunk(
  'auth/deselectDrawing',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.deselectDrawing(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const fetchAttachmentDetails = createAsyncThunk(
  'auth/fetchAttachmentDetails',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchAttachmentDetails(getState, id);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const uploadDocument = createAsyncThunk(
  'auth/uploadDocument',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.uploadDocument(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const deleteDocument = createAsyncThunk(
  'auth/deleteDocument',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.deleteDocument(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const toggleTicketLabel = createAsyncThunk(
  'auth/toggleTicketLabel',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.toggleTicketLabel(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const deleteTicketLabel = createAsyncThunk(
  'auth/deleteTicketLabel',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.deleteTicketLabel(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getArcsiteData = createAsyncThunk(
  'auth/getArcsiteData',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.getArcsiteData(getState, id);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const emailSubmit = createAsyncThunk(
  'auth/emailSubmit',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.emailSubmit(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const updateTicketData = createAsyncThunk(
  'auth/updateTicketData',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.updateTicketData(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getTicketEmails = createAsyncThunk(
  'auth/getTicketEmails',
  async (id, { rejectWithValue, getState }) => {
    try {
      const response = await api.getTicketEmails(getState, id);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const addTicketLabel = createAsyncThunk(
  'auth/addTicketLabel',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.addTicketLabel(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getMessageResponse = createAsyncThunk(
  'email/getMessageResponse',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.messageResponse(getState, data);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);
export const exportTemplate = createAsyncThunk(
  'auth/exportTemplate',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.exportTemplate(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const generateTemplateLink = createAsyncThunk(
  'auth/generateTemplateLink',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.generateTemplateLink(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const replaceTicketImage = createAsyncThunk(
  'auth/replaceTicketImage',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.replaceTicketImage(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const createCustomInvoice = createAsyncThunk(
  'auth/createCustomInvoice',
  async (data, { rejectWithValue, getState }) => {
    try {
      const response = await api.createCustomInvoice(getState, data);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  },
);
export const getAllInOneAppointmentFields = createAsyncThunk(
  'auth/getAllInOneAppointmentFields',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await api.getAllInOneAppointmentFields(getState);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const fetchAllInvoicesThunk = createAsyncThunk(
  'auth/fetchAllInvoices',
  async (params, { rejectWithValue, getState }) => {
    try {
      const response = await api.fetchAllInvoices(getState, params);
      return response;
    } catch (error) {
      return rejectWithValue(error?.response?.data || 'An unexpected error occurred');
    }
  },
);

export const getAppointmentTypes = createAsyncThunk(
  'main/getAppointmentTypes',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await api.getAppointmentTypes(getState);
      return response;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);
export const updateAttachmentName = createAsyncThunk(
  'auth/updateAttachmentName',
  async ({ id, attachment_name }, { rejectWithValue, getState }) => {
    try {
      const response = await api.updateAttachmentName(getState, id, attachment_name);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  }
);
export const fetchRooferContractors = createAsyncThunk(
  'auth/fetchRooferContractors',
  async (_, { getState, rejectWithValue }) => {
    try {
      const response = await api.getRooferContractors(getState);
      return response;
    } catch (error) {
      console.log(error);
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const { FULFILLED: GET_TICKET_COLUMNS_FULFILLED } = getTicketColumns;
export const { REJECTED: GET_TICKET_COLUMNS_REJECTED } = getTicketColumns;
