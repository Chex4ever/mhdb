// frontend\src\services\medicalHistoryService.ts
import { api } from "./api";
import {
  MedicalHistory,
  MedicalHistoryCreate,
  MedicalHistoryUpdate,
  MedicalHistorySearchParams,
  Patient,
  PatientCreate,
  PatientUpdate,
} from "../types";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Типы для ответов API
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

// Сервис для работы с историями болезни
export const medicalHistoryService = {
  // Получить все истории с пагинацией
  getAll: async (params: MedicalHistorySearchParams = {}) => {
    const response = await api.get<PaginatedResponse<MedicalHistory>>(
      "/medical-histories/",
      { params }
    );
    return response.data;
  },

  // Получить историю по номеру и году
  getByNumberYear: async (year: number, number: number) => {
    const response = await api.get<MedicalHistory>(
      `/medical-histories/${year}/${number}`
    );
    return response.data;
  },

  // Поиск историй
  search: async (params: MedicalHistorySearchParams) => {
    const response = await api.get<MedicalHistory[]>(
      "/medical-histories/search",
      { params }
    );
    return response.data;
  },

  // Создать новую историю
  create: async (data: MedicalHistoryCreate) => {
    const response = await api.post<MedicalHistory>(
      "/medical-histories/",
      data
    );
    return response.data;
  },

  // Обновить историю
  update: async (id: number, data: MedicalHistoryUpdate) => {
    const response = await api.put<MedicalHistory>(
      `/medical-histories/${id}`,
      data
    );
    return response.data;
  },

  // Удалить историю
  delete: async (id: number) => {
    const response = await api.delete(`/medical-histories/${id}`);
    return response.data;
  },

  // Получить статистику
  getStats: async () => {
    const response = await api.get("/medical-histories/stats");
    return response.data;
  },

  // Импорт из МИС
  importFromMIS: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/medical-histories/import", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Экспорт в Excel
  exportToExcel: async (params: MedicalHistorySearchParams = {}) => {
    const response = await api.get("/medical-histories/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },

  // Проверить дубликаты
  checkDuplicates: async (year: number, number: number) => {
    const response = await api.get<{
      isDuplicate: boolean;
      duplicates: MedicalHistory[];
    }>(`/medical-histories/check-duplicate/${year}/${number}`);
    return response.data;
  },
};

// Сервис для работы с пациентами
export const patientService = {
  getAll: async (params: any = {}) => {
    const response = await api.get<PaginatedResponse<Patient>>("/patients/", {
      params,
    });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<Patient>(`/patients/${id}`);
    return response.data;
  },

  create: async (data: PatientCreate) => {
    const response = await api.post<Patient>("/patients/", data);
    return response.data;
  },

  update: async (id: number, data: PatientUpdate) => {
    const response = await api.put<Patient>(`/patients/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/patients/${id}`);
    return response.data;
  },

  search: async (query: string) => {
    const response = await api.get<Patient[]>(`/patients/search?q=${query}`);
    return response.data;
  },
};

export const useMedicalHistories = (
  params: MedicalHistorySearchParams = {}
) => {
  return useQuery({
    queryKey: ["medical-histories", params],
    queryFn: () => medicalHistoryService.getAll(params),
  });
};

export const useMedicalHistory = (year: number, number: number) => {
  return useQuery({
    queryKey: ["medical-history", year, number],
    queryFn: () => medicalHistoryService.getByNumberYear(year, number),
    enabled: !!year && !!number,
  });
};

export const useCreateMedicalHistory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: medicalHistoryService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical-histories"] });
    },
  });
};

export const useUpdateMedicalHistory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: MedicalHistoryUpdate }) =>
      medicalHistoryService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["medical-histories"] });
      queryClient.invalidateQueries({
        queryKey: ["medical-history", variables.id],
      });
    },
  });
};

export const useDeleteMedicalHistory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => medicalHistoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical-histories"] });
    },
    onError: (error: any) => {
      console.error("Error deleting medical history:", error);
      throw error;
    },
  });
};

export const usePatients = (params: any = {}) => {
  return useQuery({
    queryKey: ["patients", params],
    queryFn: () => patientService.getAll(params),
  });
};

export const usePatient = (id: number) => {
  return useQuery({
    queryKey: ["patient", id],
    queryFn: () => patientService.getById(id),
    enabled: !!id,
  });
};

export const useCreatePatient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patientService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
  });
};

export const useUpdatePatient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: PatientUpdate }) =>
      patientService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      queryClient.invalidateQueries({ queryKey: ["patient", variables.id] });
    },
  });
};

export const useDeletePatient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => patientService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (error: any) => {
      console.error("Error deleting patient:", error);
      throw error;
    },
  });
};

// Хуки для поиска
export const useSearchPatients = (query: string) => {
  return useQuery({
    queryKey: ["search-patients", query],
    queryFn: () => patientService.search(query),
    enabled: query.length > 2, // Ищем только если больше 2 символов
    staleTime: 30000, // Кэшируем на 30 секунд
  });
};

// Хуки для статистики
export const useMedicalHistoryStats = () => {
  return useQuery({
    queryKey: ["medical-history-stats"],
    queryFn: () => medicalHistoryService.getStats(),
    staleTime: 60000, // Кэшируем на 1 минуту
  });
};

// Хуки для проверки дубликатов
export const useCheckDuplicate = (year: number, number: number) => {
  return useQuery({
    queryKey: ["check-duplicate", year, number],
    queryFn: () => medicalHistoryService.checkDuplicates(year, number),
    enabled: !!year && !!number,
  });
};
