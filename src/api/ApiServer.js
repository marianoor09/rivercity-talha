import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// export const BASE_URL = 'http://rivercitygutters.instantsolutionslab.site/backend/public/api';
export const BASE_URL = 'https://api.rcgtracker.com/api';
export const SQUARE_URL = 'https://app.squareup.com/pay-invoice';
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const API_ENDPOINTS = {
  DELETE_TICKET_BOARD: `${BASE_URL}/delete-ticket-board`,
  GET_APPOINTMENT_TYPES: `${BASE_URL}/get-appointment-types`,
};

export const getApi = (url, token, signal) => {
  return apiClient.get(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  });
};

export const api = {
  login: async userData => {
    try {
      const response = await apiClient.post('/login', userData);
      const { token } = response.data;
      await AsyncStorage.setItem('userToken', token);
      return response.data;
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  },
  register: async userData => {
    try {
      const response = await apiClient.post('/register', userData);

      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getAllRoles: async () => {
    try {
      const response = await apiClient.get('/get-all-roles');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
  fetchUserDetails: async getState => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get('/user-settings', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  userRoleManagement: async (getState, data) => {
    try {
      console.log(data);
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/user-role-management/${data.userId}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  switchRole: async (getState, roleId) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/switch-role/${roleId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  fetchAllBoards: async (getState, params) => {
    try {
      const { token } = getState().auth;
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          ...params,
        },
      };

      const response = await apiClient.get(
        '/get-all-or-my-associated-boards',
        config,
      );
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.log('errrrrrr', error.response.data);
      throw error;
    }
  },
  fetchBouncieToken: async getState => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post('/fetch-bouncie-access-token', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  fetchBoardDetails: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/board-detail/${data.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: data.signal,
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  fetchInvoiceData: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-ticket-invoice/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  fetchTicketDetails: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/ticket-detail/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  loadMoreTicket: async (getState, data) => {
    try {
      const { token } = getState().auth;
      console.log(data, token);
      const response = await apiClient.get(
        `/column-tickets/${data.column_id}`,
        {
          params: {
            board_id: data.board_id,
            page: data.page,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  fetchAllMembers: async getState => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-all-users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  fetchAllSalesMembers: async getState => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-all-users?role=2`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  fetchAllVehicles: async (getState, token) => {
    try {
      const response = await apiClient.get(`/get-all-vehicles`, {
        headers: {
          Bouncieaccesstoken: token,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getAllVehicles: async getState => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-all-vehicles`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  assignVehicle: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/assigned-vehicles-of-users/${data.userId}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  fetchAllColumns: async getState => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/columns`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  addMembersToBoard: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/add-member`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  addColumnsToBoard: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/add-column`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  updateColumnName: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/update-column/${data.id}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  deleteColumn: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/delete-column/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  deleteTicket: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/delete-ticket`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  createNewBoard: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/create-board`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  sendInvoiceEmail: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/send-invoice-email/${id}`, '', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  createBoardTicket: async (getState, data) => {
    // console.log('createBoardTicket data', data);
    try {
      const { token } = getState().auth;
      console.log('createBoardTicket data', data);
      const response = await apiClient.post(`/create-ticket`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  emailSubmit: async (getState, data) => {
    try {
      const formData = new FormData();
      data?.email?.length > 0 &&
        data.email.forEach(email => {
          formData.append('email[]', email);
        });
      formData.append('subject', data.subject);
      formData.append('message', data.message);
      formData.append('signature_text', data.signatureMessage);
      data?.cc?.length > 0 &&
        data.cc.forEach(elem => {
          formData.append('cc_emails[]', elem);
        });
      data?.attachments?.length > 0 &&
        data.attachments.forEach(elem => {
          formData.append('attachments[]', {
            uri: elem.fileCopyUri,
            type: elem.type, // MIME type
            name: elem.name,
          });
        });
      data.signature && data.signature.startsWith('file')
        ? formData.append('signature_image', {
          uri: data.signature.fileCopyUri,
          name: data.signature?.split('/').pop(),
          type: `image/${data.signature?.split('.').pop()}`,
        })
        : formData.append('default_signature_image', data.signature);
      console.log(formData);
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/send-ticket-email/${data.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,

            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  messageResponse: async (getState, data) => {
    try {
      const { token } = getState().auth;

      const response = await apiClient.get('/get-configs', {
        params: { message: data.message },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('messageResponse', response);
      return response.data;
    } catch (error) {
      throw error;
    }
  },


  updateTicketData: async (getState, data) => {

    console.log("this is my updateTicketData payload", data)
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/update-ticket/${data.id}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("this is my updateTicketData response", response.data)
      return response.data;

    } catch (error) {
      console.log("this is my updateTicketData error", error)
      throw error;
    }
  },

  deleteAppointment: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.delete(`delete-appointment/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getTicketEmails: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/ticket-emails/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  moveTicketToBoard: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/assign-ticket-board/${data.ticket_id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  copyTicketToBoard: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/copy-ticket`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  toggleVetted: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/ticket-vetted-toggle`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  sendNiceJob: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/send-ticket-review/${data.ticket_id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  toggleArchive: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/board-archive-toggle`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  updateBoardTicket: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/update-board/${data.id}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  updateUser: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/user-update/${data.id}`,
        data.formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.log('errr', error);
      throw error;
    }
  },
  userSettingUpdate: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/user-settings`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.log('errr', error.message);
      throw error;
    }
  },

  assignTicketToMember: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/assign-ticket-member/${data.ticket_id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  createAppointment: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/create-appointment`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  createCustomInvoice: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/create-ticket-invoice`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  editAppointment: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/edit-appointment/${data.id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  addActivityOnTicket: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/add-comment-in-ticket`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  moveTicket: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/move-ticket/${data.ticket_id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getAppointments: async getState => {
    try {
      const { token, userData } = getState().auth;
      const response = await apiClient.get(`/get-all-appointments`, {
        // params: {
        //   user_id: userData.id,
        // },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getAllInOneAppointmentFields: async getState => {
    try {
      const { token } = getState().auth;

      const response = await apiClient.get(`/get-all-in-one-appointment-fields`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  uploadDocument: async (getState, data) => {
    try {
      const formData = new FormData();
      formData.append('attachments[]', data.document);
      const { token, userData } = getState().auth;
      const response = await apiClient.post(
        `/add-attachment/${data.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  deleteDocument: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/delete-attachment/${id}`, '', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  deleteDocument: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/delete-attachment/${id}`, '', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  addTicketLabel: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/add-board-tickets-label`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  toggleTicketLabel: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/toggle-ticket-label`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  deleteTicketLabel: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/delete-label/${data.board_label_id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  fetchBoardLabels: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/fetch-board-labels`, {
        params: {
          board_id: data.board_id,
          ticket_id: data.ticket_id,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getDetails: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/user-detail/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  generateReportForBoard: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(
        `/generate-report-detail-of-tickets`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: data,
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  activateDrawing: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/active-drawing`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  deselectDrawing: async (getState, data) => {
    try {
      const { token } = getState().auth;
      console.log("data 123 123 123", data);
      const response = await apiClient.post(`/active-drawing`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("response 123 123 123", response);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  replaceTicketImage: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/replace-ticket-image/${data.ticket_id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getArcsiteData: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(
        `/get-drawing-proposal-line-items/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getCustomFields: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-ticket-custom-fields`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getCardFields: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-ticket-card-fields`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getTicketComments: async (getState, params) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-ticket-comments`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          board_ticket_id: params.id,
          page: params.page,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  getTicketColumnForCard: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(
        `/get-board-ticket-columns-for-cards`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  sendMessage: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/send-message`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getMessages: async (getState, phoneNumber) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(
        `/get-client-messages/${phoneNumber}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getTicketColumns: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/column-tickets/${data.columnId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          board_id: data.board_id,
          page: data.paginationPage,
          column_name: data.column_name,
          order_by: data.order_by,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getArcsiteData: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(
        `/get-drawing-proposal-line-items/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getTicketChartData: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/total-tickets-year`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          year: data.year,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getAllReportTemplate: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-all-report-template`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  generateTemplateLink: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(`/export-drawing-proposal`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getAllFields: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-all-in-one-ticket-fields`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('response getallfields', response);
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  fetchArcsiteAttachments: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-arcsite-drawing/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  fetchAttachmentDetails: async (getState, id) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get(`/get-drawing-detail/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('ress', response);
      return response.data;
    } catch (error) {
      console.log('err', error);
      throw error;
    }
  },

  exportTemplate: async (getState, data) => {
    try {
      const { token } = getState().auth;
      console.log("data export template", data);
      const response = await apiClient.post(`/export-drawing-proposal`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("response export template", response);
      return response.data;
    } catch (error) {
      console.log("response export template", error);
      throw error;
    }
  },
  masterSearch: async (getState, search) => {
    console.log("search value", search);
    try {
      const { token } = getState().auth;
      const response = await apiClient.get('/get-master-search?search=' + search, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("this is my response it want to", response);
      return response?.data || [];
    } catch (error) {
      return [];
    }
  },
  fetchAllInvoices: async (getState, params) => {
    try {
      const { token } = getState().auth;
      // Remove empty/null/undefined params
      const filteredParams = Object.fromEntries(
        Object.entries(params || {}).filter(
          ([, value]) =>
            value !== undefined &&
            value !== null &&
            value !== '' &&
            !(Array.isArray(value) && value.length === 0)
        )
      );
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: filteredParams,
      };
      const response = await apiClient.get('/get-all-invoices', config);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  createTicket: async (getState, data) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post('/create-ticket', data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log(response)
      return response.data;
    } catch (error) {
      console.log(error)
      throw error;
    }
  },
  getAppointmentTypes: async getState => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get('/get-appointment-types', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  updateAttachmentName: async (getState, id, attachment_name) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.post(
        `/update-ticket-attachment/${id}`,
        { attachment_name },
        {
          headers: {
            Authorization: `Bearer ${token}`,

          },
        }
      );
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getRooferContractors: async (getState) => {
    try {
      const { token } = getState().auth;
      const response = await apiClient.get('/get-all-roofer-contractor', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('ROOFER CONTRACTORS RESPONSE:', response.data);
      return response.data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

};
