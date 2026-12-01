import { create } from "zustand";
import { useMulti } from "./useMulti";

interface DeleteModalState {
  isOpen: boolean;
  questionId: string | null;
  slug: string | null;
}

interface UIStore {
  deleteModal: DeleteModalState;
  openDeleteModal: (questionId: string, slug: string) => void;
  closeDeleteModal: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  deleteModal: {
    isOpen: false,
    questionId: null,
    slug: null,
  },
  openDeleteModal: (questionId, slug) =>
    set({
      deleteModal: {
        isOpen: true,
        questionId,
        slug,
      },
    }),
  closeDeleteModal: () =>
    set({
      deleteModal: {
        isOpen: false,
        questionId: null,
        slug: null,
      },
    }),
}));

// Helper hook for efficient store selection
export const useUIStoreSelector = <K extends keyof UIStore>(
  ...keys: K[]
): Pick<UIStore, K> => {
  return useMulti(useUIStore, ...keys);
};
