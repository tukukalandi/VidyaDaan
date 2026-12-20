import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  limit,
  serverTimestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface StudyMaterial {
  id?: string;
  title: string;
  description: string;
  classLevel: string;
  subject: string;
  examType: string; // 'School Examination', 'Olympiad', 'Competitive', 'Other'
  examName: string; // Dynamic Exam Name / Chapter Name / Chapter No.
  materialType: string;
  academicYear: string;
  language: string;
  fileName: string;
  googleDriveUrl: string;
  googleDriveFileId: string;
  isPublished: boolean;
  tags: string[];
  uploadedBy?: string;
  createdAt?: any;
  updatedAt?: any;
}

const MAX_LIST_LIMIT = 200;

function sanitizeStudyMaterialPayload(data: Partial<StudyMaterial>) {
  const sanitized: Record<string, any> = {};
  if (data.title !== undefined) sanitized.title = String(data.title).trim().slice(0, 200);
  if (data.description !== undefined) sanitized.description = String(data.description).trim().slice(0, 2000);
  if (data.classLevel !== undefined) sanitized.classLevel = String(data.classLevel).trim().slice(0, 50);
  if (data.subject !== undefined) sanitized.subject = String(data.subject).trim().slice(0, 100);
  if (data.examType !== undefined) sanitized.examType = String(data.examType).trim().slice(0, 100);
  if (data.examName !== undefined) sanitized.examName = String(data.examName).trim().slice(0, 200);
  if (data.materialType !== undefined) sanitized.materialType = String(data.materialType).trim().slice(0, 100);
  if (data.academicYear !== undefined) sanitized.academicYear = String(data.academicYear).trim().slice(0, 20);
  if (data.language !== undefined) sanitized.language = String(data.language).trim().slice(0, 50);
  if (data.fileName !== undefined) sanitized.fileName = String(data.fileName).trim().slice(0, 255);
  if (data.googleDriveUrl !== undefined) sanitized.googleDriveUrl = String(data.googleDriveUrl).trim().slice(0, 2000);
  if (data.googleDriveFileId !== undefined) sanitized.googleDriveFileId = String(data.googleDriveFileId).trim().slice(0, 200);
  if (data.isPublished !== undefined) sanitized.isPublished = Boolean(data.isPublished);
  if (data.tags !== undefined) {
    sanitized.tags = data.tags
      .map((t) => String(t).trim().slice(0, 50))
      .filter(Boolean)
      .slice(0, 10);
  }
  return sanitized;
}

function getTimestampMs(value: any): number {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? 0 : parsed;
}

export const addStudyMaterial = async (data: Omit<StudyMaterial, 'id'>, userId: string) => {
  const path = 'studyMaterials';
  try {
    const collectionRef = collection(db, path);
    const payload = sanitizeStudyMaterialPayload(data);
    const docRef = await addDoc(collectionRef, {
      title: payload.title ?? '',
      description: payload.description ?? '',
      classLevel: payload.classLevel ?? '',
      subject: payload.subject ?? '',
      examType: payload.examType ?? 'School Examination',
      examName: payload.examName ?? '',
      materialType: payload.materialType ?? 'Chapter Notes',
      academicYear: payload.academicYear ?? '',
      language: payload.language ?? 'English',
      fileName: payload.fileName ?? '',
      googleDriveUrl: payload.googleDriveUrl ?? '',
      googleDriveFileId: payload.googleDriveFileId ?? '',
      isPublished: Boolean(payload.isPublished),
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      uploadedBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateStudyMaterial = async (id: string, data: Partial<StudyMaterial>) => {
  const path = `studyMaterials/${id}`;
  try {
    const docRef = doc(db, 'studyMaterials', id);
    await updateDoc(docRef, {
      ...sanitizeStudyMaterialPayload(data),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteStudyMaterial = async (id: string) => {
  const path = `studyMaterials/${id}`;
  try {
    const docRef = doc(db, 'studyMaterials', id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

export const getStudyMaterialById = async (id: string): Promise<StudyMaterial | null> => {
  const path = `studyMaterials/${id}`;
  try {
    const snap = await getDoc(doc(db, 'studyMaterials', id));
    if (!snap.exists()) return null;
    return {
      id: snap.id,
      ...snap.data(),
    } as StudyMaterial;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

export const getStudyMaterials = async (filters: QueryConstraint[] = []) => {
  const path = 'studyMaterials';
  try {
    const collectionRef = collection(db, path);
    const q = query(collectionRef, ...filters, limit(MAX_LIST_LIMIT));
    const snapshot = await getDocs(q);

    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as StudyMaterial[];

    return items.sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export interface Video {
  id?: string;
  categoryType: string;
  classOrExam: string;
  subject: string;
  chapter: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string;
  status: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export interface QuizData {
  id?: string;
  title: string;
  classLevel: string;
  subject: string;
  chapter: string;
  topic: string;
  htmlContent: string;
  status: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export const getVideos = async (filters: QueryConstraint[] = []) => {
  const path = 'videos';
  try {
    const collectionRef = collection(db, path);
    const q = query(collectionRef, ...filters, limit(100));
    const snapshot = await getDocs(q);

    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as Video[];

    return items.sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const getQuizzes = async (filters: QueryConstraint[] = []) => {
  const path = 'quizzes';
  try {
    const collectionRef = collection(db, path);
    const q = query(collectionRef, ...filters, limit(100));
    const snapshot = await getDocs(q);

    const items = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as QuizData[];

    return items.sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};
