
import { db } from "@/lib/firebase";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  query,
  orderBy,
  getDoc
} from "firebase/firestore";

export interface Article {
  id?: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  status: 'Draft' | 'Review' | 'Published';
  category: string;
  slug: string;
  seoDescription: string;
  blocks: any[];
  updatedAt?: any;
  createdAt?: any;
}

export const articleService = {
  async createArticle(article: Omit<Article, 'id'>) {
    return await addDoc(collection(db, "articles"), {
      ...article,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  async updateArticle(articleId: string, data: Partial<Article>) {
    const docRef = doc(db, "articles", articleId);
    return await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  },

  async deleteArticle(articleId: string) {
    return await deleteDoc(doc(db, "articles", articleId));
  },

  async getArticle(articleId: string) {
    const docRef = doc(db, "articles", articleId);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return { id: snapshot.id, ...snapshot.data() } as Article;
    }
    return null;
  }
};
