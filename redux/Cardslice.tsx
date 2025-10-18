
// import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
// import axios from "axios";
// import { RootState } from "./store";

// // CartItem type
// interface CartItem {
//   id: string;
//   name: string;
//   price: number;
//   quantity: number;
// }

// interface CartState {
//   items: CartItem[];
//   loading: boolean;
// }

// const initialState: CartState = {
//   items: [],
//   loading: false,
// };

// // ----------------------
// // API Thunks
// // ----------------------

// // 2. Remove item from cart
// export const removeFromCartDB = createAsyncThunk(
//   "cart/removeFromCartDB",
//   async (id: string) => {
//     await axios.delete(`http://localhost:6000/cart/${id}`);
//     return id; // return id so we can remove from redux
//   }
// );

// // 5. Clear cart
// export const clearCartDB = createAsyncThunk("cart/clearCartDB", async () => {
//   await axios.delete("http://localhost:6000/cart");
//   return [];
// });

// // ----------------------
// // Slice
// // ----------------------
// const cartSlice = createSlice({
//   name: "cart",
//   initialState,
//   reducers: {},
//   extraReducers: (builder) => {
//     builder

//       // Remove from cart
//       .addCase(removeFromCartDB.fulfilled, (state, action) => {
//         state.items = state.items.filter((item) => item.id !== action.payload);
//       })

//       // Clear cart
//       .addCase(clearCartDB.fulfilled, (state) => {
//         state.items = [];
//       });
//   },
// });

// // Selector
// export const selectCartTotal = (state: RootState) =>
//   state.cart.items.reduce(
//     (total:any, item:any) => total + item.price * item.quantity,
//     0
//   );

// export default cartSlice.reducer;

