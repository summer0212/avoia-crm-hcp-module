import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

const API = 'http://localhost:8000'

// ── Async Thunks ──────────────────────────────────────────────────────────────
export const fetchInteractions = createAsyncThunk(
  'interactions/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${API}/interactions`)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch interactions')
    }
  }
)

export const createInteraction = createAsyncThunk(
  'interactions/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${API}/interactions`, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to create interaction')
    }
  }
)

export const updateInteraction = createAsyncThunk(
  'interactions/update',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${API}/interactions/${id}`, updates)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update interaction')
    }
  }
)

export const deleteInteraction = createAsyncThunk(
  'interactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API}/interactions/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete interaction')
    }
  }
)

// ── Slice ─────────────────────────────────────────────────────────────────────
const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    list: [],
    loading: false,
    error: null,
    editingId: null,
  },
  reducers: {
    setEditingId: (state, action) => { state.editingId = action.payload },
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      // fetchAll
      .addCase(fetchInteractions.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchInteractions.fulfilled, (state, action) => { state.loading = false; state.list = action.payload })
      .addCase(fetchInteractions.rejected, (state, action) => { state.loading = false; state.error = action.payload })
      // create
      .addCase(createInteraction.pending, (state) => { state.loading = true })
      .addCase(createInteraction.fulfilled, (state, action) => { state.loading = false; state.list.unshift(action.payload) })
      .addCase(createInteraction.rejected, (state, action) => { state.loading = false; state.error = action.payload })
      // update
      .addCase(updateInteraction.fulfilled, (state, action) => {
        const idx = state.list.findIndex(i => i.id === action.payload.id)
        if (idx !== -1) state.list[idx] = action.payload
        state.editingId = null
      })
      // delete
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.list = state.list.filter(i => i.id !== action.payload)
      })
  },
})

export const { setEditingId, clearError } = interactionSlice.actions
export default interactionSlice.reducer
