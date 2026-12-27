"use client";

import { createContext, useContext, type ReactNode } from "react";

const RegistrationPreviewContext = createContext(false);

export function RegistrationPreviewProvider({ children }: { children: ReactNode }) {
  return (
    <RegistrationPreviewContext.Provider value>
      {children}
    </RegistrationPreviewContext.Provider>
  );
}

export function useRegistrationPreview() {
  return useContext(RegistrationPreviewContext);
}
