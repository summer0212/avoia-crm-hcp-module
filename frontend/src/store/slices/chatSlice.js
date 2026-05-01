import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API = 'http://localhost:8000'

export const sendChatMessage = createAsyncThunk(
  'chat/send',
  async (message, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${API}/agent/chat`, { message })
      return { role: 'assistant', content: res.data.response }
    } catch (err) {
      return rejectWithValue('Agent error. Please try again.')
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [
      {
        role: 'assistant',
        content: "Hi! I'm your AI CRM assistant. I can help you log interactions, check HCP history, suggest follow-ups, analyze sentiment, and more. What would you like to do?",
      },
    ],
    loading: false,
  },
  reducers: {
    addUserMessage: (state, action) => {
      state.messages.push({ role: 'user', content: action.payload })
    },
    clearChat: (state) => {
      state.messages = state.messages.slice(0, 1)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => { state.loading = true })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false
        state.messages.push(action.payload)
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false
        state.messages.push({ role: 'assistant', content: action.payload })
      })
  },
})

export const { addUserMessage, clearChat } = chatSlice.actions
export default chatSlice.reducer
