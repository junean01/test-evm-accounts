import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { Address } from "viem";

interface IAccountState {
  /** The currently selected address in the app */
  selectedAddress: Address | undefined;
}

interface IAccountActions {
  /** Set the selected address */
  setSelectedAddress: (address: Address) => void;
  /** Reset the store */
  reset: () => void;
}

type IAccountStore = IAccountState & IAccountActions;

const initialState: IAccountState = {
  selectedAddress: undefined,
};

export const useAccountStore = create<IAccountStore>()(
  immer((set) => ({
    ...initialState,

    setSelectedAddress: (address: Address) =>
      set((state) => {
        state.selectedAddress = address;
      }),

    reset: () =>
      set((state) => {
        state.selectedAddress = initialState.selectedAddress;
      }),
  }))
);
