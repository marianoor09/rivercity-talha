import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../api/ApiServer';
import {
  deleteColumn,
  emailSubmit,
  fetchAllBoards,
  fetchAllMembers,
  fetchAllSalesMembers,
  fetchBoardDetails,
  fetchTicketDetails,
  fetchUserDetails,
  generateTemplateLink,
  getAllRoles,
  getTicketColumns,
  loadMoreTicket,
  loginUser,
  replaceTicketImage,
  sendNiceJob,
  toggleArchive,
  toggleVetted,
  fetchAllInvoicesThunk,
  fetchRooferContractors
} from './mainThunk';
import { act } from 'react';
const INITIALSTATE = {
  darkMode: false,
  userData: null,
  token: null,
  boards: null,
  boardDetails: null,
  ticketDetails: null,
  allMembers: [],
  allSalesMembers: [],
  loading: false,
  roles: [],
  currentRole: null,
  btnLoader: false,
  invoices: [],
  invoicesLoading: false,
  rooferContractors: [],
};

const authSlice = createSlice({
  name: 'auth',
  initialState: INITIALSTATE,
  reducers: {
    changeTheme: (state, action) => {
      state.darkMode = action.payload;
    },
    setToken: (state, action) => {
      state.token = action.payload;
    },
    switchRole: (state, action) => {
      state.currentRole = action.payload;
    },
    resetBoardDetails: (state, action) => {
      state.boardDetails = null;
    },
    resetTicketDetails: (state, action) => {
      state.ticketDetails = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.userData = action.payload.board;
      state.token = action.payload.token;
      // Set current role based on user's role_id
      if (action.payload.board?.role_id) {
        state.currentRole = action.payload.board.role_id;
      }
    });
    builder.addCase(fetchUserDetails.fulfilled, (state, action) => {
      state.userData = action.payload.user;
    });
    builder.addCase(getAllRoles.fulfilled, (state, action) => {
      state.roles = action.payload.data;
    });

    builder.addCase(fetchAllMembers.fulfilled, (state, action) => {
      state.allMembers = action.payload.data.map(elem => {
        return { ...elem, label: elem.name };
      });
    });
    builder.addCase(fetchBoardDetails.pending, (state, action) => {
      // state.loading = true;
    });
    builder.addCase(fetchBoardDetails.fulfilled, (state, action) => {
      state.boardDetails = action.payload.data;
      state.loading = false;
    });
    builder.addCase(fetchBoardDetails.rejected, (state, action) => {
      state.boardDetails = action.payload.data;
      state.loading = false;
    });
    builder.addCase(fetchTicketDetails.fulfilled, (state, action) => {
      state.ticketDetails = action.payload.data;
    });
    builder.addCase(emailSubmit.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(emailSubmit.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(emailSubmit.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(fetchAllBoards.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(fetchAllBoards.fulfilled, (state, action) => {
      state.loading = false;
      state.boards = action.payload.data;
    });
    builder.addCase(fetchAllBoards.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(toggleVetted.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(toggleVetted.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(toggleVetted.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(toggleArchive.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(toggleArchive.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(toggleArchive.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(sendNiceJob.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(sendNiceJob.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(sendNiceJob.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(generateTemplateLink.pending, (state, action) => {
      state.btnLoader = true;
    });
    builder.addCase(generateTemplateLink.fulfilled, (state, action) => {
      state.btnLoader = false;
    });
    builder.addCase(generateTemplateLink.rejected, (state, action) => {
      state.btnLoader = false;
    });
    builder.addCase(loadMoreTicket.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(loadMoreTicket.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(replaceTicketImage.fulfilled, (state, action) => {
      state.ticketDetails = action.payload.data;
    });

    builder.addCase(loadMoreTicket.fulfilled, (state, action) => {
      const { ticket, pagination } = action.payload;

      if (!ticket.length) return; // Prevent errors if ticket array is empty

      const columnId = ticket[0].column_id;
      const columnIndex = state.boardDetails.columns.findIndex(
        col => col.id === columnId,
      );

      if (columnIndex !== -1) {
        state.boardDetails.columns[columnIndex].ticket.push(...ticket);
        state.boardDetails.columns[columnIndex].pagination = pagination;
      }

      state.loading = false;
    });
    builder.addCase(getTicketColumns.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(getTicketColumns.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(deleteColumn.pending, (state, action) => {
      state.loading = true;
    });
    builder.addCase(deleteColumn.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(deleteColumn.rejected, (state, action) => {
      state.loading = false;
    });

    builder.addCase(getTicketColumns.fulfilled, (state, action) => {
      const { ticket, pagination } = action.payload;

      if (!ticket.length) return;

      const columnName = ticket[0].column_name;
      const currentPage = pagination.current_page;

      // Update the board details with filtered data
      state.boardDetails = {
        ...state.boardDetails,
        columns: state.boardDetails.columns.map(col =>
          col.name === columnName
            ? {
              ...col,
              ticket: currentPage === 1 ? ticket : [...col.ticket, ...ticket],
              pagination,
            }
            : col,
        ),
      };

      state.loading = false;
    });
    builder.addCase(fetchAllInvoicesThunk.pending, (state) => {
      state.invoicesLoading = true;
    });
    builder.addCase(fetchAllInvoicesThunk.fulfilled, (state, action) => {
      state.invoicesLoading = false;
      state.invoices = action.payload.data || [];
    });
    builder.addCase(fetchAllInvoicesThunk.rejected, (state) => {
      state.invoicesLoading = false;
      state.invoices = [];
    });
    builder.addCase(fetchRooferContractors.fulfilled, (state, action) => {
      state.rooferContractors = action.payload.data;
    });
    builder.addCase(fetchAllSalesMembers.fulfilled, (state, action) => {
      state.allSalesMembers = action.payload.data || [];
    });
  },
});
export const { changeTheme, setToken, switchRole, resetBoardDetails, resetTicketDetails } =
  authSlice.actions;
export default authSlice.reducer;
