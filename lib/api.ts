import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
      }
      return headers;
    },
  }),
  tagTypes: ['Stadiums', 'Stadium', 'Users', 'Me', 'MyStadiums', 'Bookings', 'Favorites'],
  endpoints: (builder) => ({
    // ====== AUTH ======
    login: builder.mutation<any, { username: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      invalidatesTags: ['Me'],
    }),
    register: builder.mutation<any, { username: string; password: string; role: string }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      invalidatesTags: ['Me'],
    }),
    getMe: builder.query<any, void>({
      query: () => '/auth/me',
      providesTags: ['Me'],
    }),

    // ====== STADIUMS ======
    getStadiums: builder.query<any, void>({
      query: () => '/stadiums',
      providesTags: ['Stadiums'],
    }),
    getStadiumById: builder.query<any, string>({
      query: (id) => `/stadiums/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Stadium', id }],
    }),
    getMyStadiums: builder.query<any, void>({
      query: () => '/stadiums/my',
      providesTags: ['MyStadiums'],
    }),
    createStadium: builder.mutation<any, any>({
      query: (body) => ({ url: '/stadiums', method: 'POST', body }),
      invalidatesTags: ['Stadiums', 'MyStadiums'],
    }),
    updateStadium: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/stadiums/${id}`, method: 'PUT', body }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Stadium', id }, 'Stadiums'],
    }),
    deleteStadium: builder.mutation<any, string>({
      query: (id) => ({ url: `/stadiums/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Stadiums', 'MyStadiums'],
    }),

    // ====== REVIEWS ======
    createReview: builder.mutation<any, { stadiumId: string; body: { text: string; rating: number } }>({
      query: ({ stadiumId, body }) => ({ url: `/stadiums/${stadiumId}/reviews`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { stadiumId }) => [{ type: 'Stadium', id: stadiumId }, 'Stadiums'],
    }),

    // ====== USERS ======
    getUsers: builder.query<any, void>({
      query: () => '/users',
      providesTags: ['Users'],
    }),
    getUserById: builder.query<any, string>({
      query: (id) => `/users/${id}`,
    }),
    createUser: builder.mutation<any, any>({
      query: (body) => ({ url: '/users', method: 'POST', body }),
      invalidatesTags: ['Users'],
    }),
    updateUser: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Users', 'Me'],
    }),
    deleteUser: builder.mutation<any, string>({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users'],
    }),

    // ====== BOOKINGS ======
    getMyBookings: builder.query<any, void>({
      query: () => '/bookings',
      providesTags: ['Bookings'],
    }),
    createBooking: builder.mutation<any, { stadiumId: string; date: string; timeSlots: string[] }>({
      query: (body) => ({ url: '/bookings', method: 'POST', body }),
      invalidatesTags: ['Bookings', 'Stadiums', 'Stadium'],
    }),

    // ====== FAVORITES ======
    getMyFavorites: builder.query<any, void>({
      query: () => '/favorites',
      providesTags: ['Favorites'],
    }),
    toggleFavorite: builder.mutation<any, { stadiumId: string }>({
      query: (body) => ({ url: '/favorites', method: 'POST', body }),
      invalidatesTags: ['Favorites'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
  useGetStadiumsQuery,
  useGetStadiumByIdQuery,
  useGetMyStadiumsQuery,
  useCreateStadiumMutation,
  useUpdateStadiumMutation,
  useDeleteStadiumMutation,
  useCreateReviewMutation,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetMyBookingsQuery,
  useCreateBookingMutation,
  useGetMyFavoritesQuery,
  useToggleFavoriteMutation,
} = api;
