
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

export interface SiteSettings {
  siteName: string;
  defaultSeoDescription: string;
  gaId: string;
  updatedAt?: any;
}

export const settingsService = {
  async getSettings(): Promise<SiteSettings | null> {
    const docRef = doc(db, "settings", "global");
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data() as SiteSettings;
    }
    return null;
  },

  async updateSettings(data: SiteSettings) {
    const docRef = doc(db, "settings", "global");
    return await setDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }
};
