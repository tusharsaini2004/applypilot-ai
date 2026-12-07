import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { storage } from '../lib/storage.js';
import { DEMO_APPLICATIONS } from '../lib/constants.js';

const STORAGE_KEY = 'state';

const DEFAULT_STATE = {
  resumeText: '',
  resumeAnalysis: null,
  lastMatch: null,
  applications: [],
  coverLetters: [],
  interviewPreps: [],
};

const AppContext = createContext(null);

function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => ({
    ...DEFAULT_STATE,
    ...storage.get(STORAGE_KEY, {}),
  }));

  // Persist to localStorage, debounced so typing in a large resume textarea
  // doesn't trigger a synchronous storage write on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => storage.set(STORAGE_KEY, state), 300);
    return () => clearTimeout(timer);
  }, [state]);

  const setResumeText = useCallback(
    (resumeText) => setState((prev) => ({ ...prev, resumeText })),
    [],
  );

  const setResumeAnalysis = useCallback(
    (resumeAnalysis) => setState((prev) => ({ ...prev, resumeAnalysis })),
    [],
  );

  const setLastMatch = useCallback(
    (lastMatch) => setState((prev) => ({ ...prev, lastMatch })),
    [],
  );

  const addApplication = useCallback((application) => {
    setState((prev) => ({
      ...prev,
      applications: [
        { id: newId(), createdAt: new Date().toISOString(), ...application },
        ...prev.applications,
      ],
    }));
  }, []);

  const updateApplication = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === id ? { ...app, ...patch } : app,
      ),
    }));
  }, []);

  const removeApplication = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((app) => app.id !== id),
    }));
  }, []);

  const addCoverLetter = useCallback((entry) => {
    setState((prev) => ({
      ...prev,
      coverLetters: [
        { id: newId(), createdAt: new Date().toISOString(), ...entry },
        ...prev.coverLetters,
      ].slice(0, 25),
    }));
  }, []);

  const addInterviewPrep = useCallback((entry) => {
    setState((prev) => ({
      ...prev,
      interviewPreps: [
        { id: newId(), createdAt: new Date().toISOString(), ...entry },
        ...prev.interviewPreps,
      ].slice(0, 15),
    }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      applications: [
        ...DEMO_APPLICATIONS.map((app) => ({
          id: newId(),
          createdAt: new Date().toISOString(),
          ...app,
        })),
        ...prev.applications,
      ],
    }));
  }, []);

  const clearAll = useCallback(() => setState({ ...DEFAULT_STATE }), []);

  const value = useMemo(
    () => ({
      ...state,
      setResumeText,
      setResumeAnalysis,
      setLastMatch,
      addApplication,
      updateApplication,
      removeApplication,
      addCoverLetter,
      addInterviewPrep,
      loadDemoData,
      clearAll,
    }),
    [
      state,
      setResumeText,
      setResumeAnalysis,
      setLastMatch,
      addApplication,
      updateApplication,
      removeApplication,
      addCoverLetter,
      addInterviewPrep,
      loadDemoData,
      clearAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>.');
  return ctx;
}
