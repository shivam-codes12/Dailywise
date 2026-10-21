import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Progress, Session, Today } from '../../../shared/types';
import { api, RequestError } from '../services/api';

export interface DailyData {
  session: Session;
  today: Today;
  progress: Progress;
}
interface DailyState {
  data: DailyData | null;
  error: string | null;
  refreshing: boolean;
  refresh: () => Promise<void>;
}
const Context = createContext<DailyState | null>(null);
let sessionRequest: Promise<Session> | undefined;
function session() {
  if (!sessionRequest)
    sessionRequest = api<Session>('/session', {}).finally(() => {
      sessionRequest = undefined;
    });
  return sessionRequest;
}
export function DailyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DailyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const requestNumber = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++requestNumber.current;
    setRefreshing(true);
    try {
      const guest = await session();
      const [today, progress] = await Promise.all([
        api<Today>('/today'),
        api<Progress>('/progress'),
      ]);
      if (request === requestNumber.current) {
        setData({ session: guest, today, progress });
        setError(null);
      }
    } catch (failure) {
      if (request === requestNumber.current)
        setError(
          failure instanceof RequestError ? failure.message : 'Please try connecting again.',
        );
    } finally {
      if (request === requestNumber.current) setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
    const focus = () => {
      void refresh();
    };
    window.addEventListener('focus', focus);
    return () => {
      window.removeEventListener('focus', focus);
      requestNumber.current++;
    };
  }, [refresh]);
  // The server tells us when a new calendar day starts; no browser-clock date decisions.
  useEffect(() => {
    if (!data) return;
    const wait = Math.max(1000, Date.parse(data.today.resetAt) - Date.parse(data.today.serverTime));
    const timer = window.setTimeout(
      () => {
        void refresh();
      },
      Math.min(wait + 100, 2147483647),
    );
    return () => clearTimeout(timer);
  }, [data, refresh]);
  return (
    <Context.Provider value={{ data, error, refreshing, refresh }}>{children}</Context.Provider>
  );
}
export function useDaily() {
  const value = useContext(Context);
  if (!value) throw new Error('DailyProvider is required.');
  return value;
}
