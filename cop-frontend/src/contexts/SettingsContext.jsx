// src/contexts/SettingsContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { content } from '../api/client';

const Ctx = createContext({});
export const useSettings = () => useContext(Ctx);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    church_name: 'The Church of Pentecost',
    church_sub:  'Mankessim Area – Estate District',
  });

  useEffect(() => {
    content.getSettings()
      .then(r => setSettings(r.data))
      .catch(() => {});
  }, []);

  const refresh = () => content.getSettings().then(r => setSettings(r.data));

  return <Ctx.Provider value={{ settings, refresh }}>{children}</Ctx.Provider>;
}
