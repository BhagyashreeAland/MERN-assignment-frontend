import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product, ProductState } from '../types';

const createEmptyProduct = (): Product => ({
  id: crypto.randomUUID(),
  name: '',
  quantity: 1,
  rate: 0,
});

const initialState: ProductState = {
  products: [createEmptyProduct()],
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    addProduct: (state) => {
      state.products.push(createEmptyProduct());
    },
    removeProduct: (state, action: PayloadAction<string>) => {
      if (state.products.length > 1) {
        state.products = state.products.filter((p) => p.id !== action.payload);
      }
    },
    updateProduct: (state, action: PayloadAction<{ id: string; field: keyof Product; value: string | number }>) => {
      const product = state.products.find((p) => p.id === action.payload.id);
      if (product) {
        (product[action.payload.field] as string | number) = action.payload.value;
      }
    },
    resetProducts: (state) => {
      state.products = [createEmptyProduct()];
    },
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
  },
});

export const { addProduct, removeProduct, updateProduct, resetProducts, setProducts } = productSlice.actions;
export default productSlice.reducer;
