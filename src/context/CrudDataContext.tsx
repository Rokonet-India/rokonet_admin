"use client";

import {
  Doctor,
  MR,
  News,
  initialDoctors,
  initialMRs,
  initialNews,
} from "@/data/dummyData";
import { CrudEntityKey } from "@/components/crud/types";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type CrudItem = Doctor | MR | News;

interface CrudDataContextValue {
  doctors: Doctor[];
  mrs: MR[];
  news: News[];
  getItems: (key: CrudEntityKey) => CrudItem[];
  getItem: (key: CrudEntityKey, id: number) => CrudItem | undefined;
  getNextId: (key: CrudEntityKey) => number;
  addItem: (key: CrudEntityKey, item: CrudItem) => void;
  updateItem: (key: CrudEntityKey, item: CrudItem) => void;
  deleteItem: (key: CrudEntityKey, id: number) => void;
}

const CrudDataContext = createContext<CrudDataContextValue | null>(null);

export function CrudDataProvider({ children }: { children: React.ReactNode }) {
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [mrs, setMRs] = useState<MR[]>(initialMRs);
  const [news, setNews] = useState<News[]>(initialNews);

  const getItems = useCallback(
    (key: CrudEntityKey): CrudItem[] => {
      if (key === "doctor") return doctors;
      if (key === "mr") return mrs;
      return news;
    },
    [doctors, mrs, news]
  );

  const getItem = useCallback(
    (key: CrudEntityKey, id: number): CrudItem | undefined => {
      return getItems(key).find((item) => item.id === id);
    },
    [getItems]
  );

  const getNextId = useCallback(
    (key: CrudEntityKey): number => {
      const items = getItems(key);
      return items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;
    },
    [getItems]
  );

  const addItem = useCallback((key: CrudEntityKey, item: CrudItem) => {
    if (key === "doctor") {
      setDoctors((prev) => [...prev, item as Doctor]);
    } else if (key === "mr") {
      setMRs((prev) => [...prev, item as MR]);
    } else {
      setNews((prev) => [...prev, item as News]);
    }
  }, []);

  const updateItem = useCallback((key: CrudEntityKey, item: CrudItem) => {
    if (key === "doctor") {
      setDoctors((prev) =>
        prev.map((row) => (row.id === item.id ? (item as Doctor) : row))
      );
    } else if (key === "mr") {
      setMRs((prev) =>
        prev.map((row) => (row.id === item.id ? (item as MR) : row))
      );
    } else {
      setNews((prev) =>
        prev.map((row) => (row.id === item.id ? (item as News) : row))
      );
    }
  }, []);

  const deleteItem = useCallback((key: CrudEntityKey, id: number) => {
    if (key === "doctor") {
      setDoctors((prev) => prev.filter((row) => row.id !== id));
    } else if (key === "mr") {
      setMRs((prev) => prev.filter((row) => row.id !== id));
    } else {
      setNews((prev) => prev.filter((row) => row.id !== id));
    }
  }, []);

  const value = useMemo(
    () => ({
      doctors,
      mrs,
      news,
      getItems,
      getItem,
      getNextId,
      addItem,
      updateItem,
      deleteItem,
    }),
    [
      doctors,
      mrs,
      news,
      getItems,
      getItem,
      getNextId,
      addItem,
      updateItem,
      deleteItem,
    ]
  );

  return (
    <CrudDataContext.Provider value={value}>{children}</CrudDataContext.Provider>
  );
}

export function useCrudData() {
  const context = useContext(CrudDataContext);
  if (!context) {
    throw new Error("useCrudData must be used within CrudDataProvider");
  }
  return context;
}
