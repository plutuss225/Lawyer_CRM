"use client";

import React, { createContext, useContext, useState } from "react";
import {
  INITIAL_ACTS,
  INITIAL_ADVOCATES,
  INITIAL_CASES,
} from "../data/seedData";
import { Advocate, CaseRecord, LegalAct } from "../types/crm";

interface CRMContextValue {
  cases: CaseRecord[];
  advocates: Advocate[];
  acts: LegalAct[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  addCase: (newCase: CaseRecord) => void;
  updateCase: (updated: CaseRecord) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
  selectedCase: CaseRecord | null;
  setSelectedCase: (c: CaseRecord | null) => void;
  getAdvocateName: (id: string) => string;
}

const CRMContext = createContext<CRMContextValue | null>(null);

export function CRMProvider({ children }: { children: React.ReactNode }) {
  const [cases, setCases] = useState<CaseRecord[]>(INITIAL_CASES);
  const [advocates] = useState<Advocate[]>(INITIAL_ADVOCATES);
  const [acts] = useState<LegalAct[]>(INITIAL_ACTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<CaseRecord | null>(null);

  const addCase = (newCase: CaseRecord) => {
    setCases((prev) => [newCase, ...prev]);
  };

  const updateCase = (updated: CaseRecord) => {
    setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setSelectedCase(updated);
  };

  const getAdvocateName = (id: string) =>
    advocates.find((a) => a.id === id)?.name || "Unassigned";

  return (
    <CRMContext.Provider
      value={{
        cases,
        advocates,
        acts,
        searchQuery,
        setSearchQuery,
        addCase,
        updateCase,
        isAddModalOpen,
        setIsAddModalOpen,
        selectedCase,
        setSelectedCase,
        getAdvocateName,
      }}
    >
      {children}
    </CRMContext.Provider>
  );
}

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error("useCRM must be used inside CRMProvider");
  return ctx;
}
