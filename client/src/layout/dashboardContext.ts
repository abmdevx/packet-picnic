import { useOutletContext } from "react-router-dom";

export interface DashboardOutletContext {
  /** Open the upload dialog, optionally with files that were dropped. */
  openUpload: (files?: File[]) => void;
  /** Ids of files uploaded in the last few seconds (for the "New" badge). */
  recentIds: string[];
}

export const useDashboard = () => useOutletContext<DashboardOutletContext>();
