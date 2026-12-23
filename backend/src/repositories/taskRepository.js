import { getDb } from "../config/firebase.js";

const COLLECTION = "tasks";

function toTask(doc) {
  return { id: doc.id, ...doc.data() };
}

/** Firestore-backed data access for the "tasks" collection. */
export const firestoreTaskRepository = {
  async findAll() {
    const snapshot = await getDb().collection(COLLECTION).orderBy("createdAt", "desc").get();
    return snapshot.docs.map(toTask);
  },

  async findById(id) {
    const doc = await getDb().collection(COLLECTION).doc(id).get();
    return doc.exists ? toTask(doc) : null;
  },

  async create(data) {
    const now = new Date().toISOString();
    const record = { ...data, createdAt: now, updatedAt: now };
    const ref = await getDb().collection(COLLECTION).add(record);
    return { id: ref.id, ...record };
  },

  async update(id, data) {
    const ref = getDb().collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.update({ ...data, updatedAt: new Date().toISOString() });
    return toTask(await ref.get());
  },

  async remove(id) {
    const ref = getDb().collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.delete();
    return toTask(doc);
  },

  async ping() {
    await getDb().collection(COLLECTION).limit(1).get();
  },
};
