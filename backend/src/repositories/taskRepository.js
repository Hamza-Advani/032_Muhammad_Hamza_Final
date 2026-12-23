import { getAdminDb, getFirebaseMode, getWebDb, missingConfigError } from "../config/firebase.js";

const COLLECTION = "tasks";

/** Firestore access through the Admin SDK (service account). */
const adminRepository = {
  async findAll() {
    const db = await getAdminDb();
    const snapshot = await db.collection(COLLECTION).orderBy("createdAt", "desc").get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  },
  async findById(id) {
    const doc = await (await getAdminDb()).collection(COLLECTION).doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },
  async create(record) {
    const ref = await (await getAdminDb()).collection(COLLECTION).add(record);
    return { id: ref.id, ...record };
  },
  async update(id, changes) {
    const ref = (await getAdminDb()).collection(COLLECTION).doc(id);
    if (!(await ref.get()).exists) return null;
    await ref.update(changes);
    const doc = await ref.get();
    return { id: doc.id, ...doc.data() };
  },
  async remove(id) {
    const ref = (await getAdminDb()).collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.delete();
    return { id: doc.id, ...doc.data() };
  },
  async ping() {
    await (await getAdminDb()).collection(COLLECTION).limit(1).get();
  },
};

/** Firestore access through the Firebase JS SDK (Firestore Lite over REST) with the web API key. */
const webRepository = {
  async lib() {
    return import("firebase/firestore/lite");
  },
  async findAll() {
    const { collection, getDocs, orderBy, query } = await this.lib();
    const snapshot = await getDocs(query(collection(await getWebDb(), COLLECTION), orderBy("createdAt", "desc")));
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  },
  async findById(id) {
    const { doc, getDoc } = await this.lib();
    const snap = await getDoc(doc(await getWebDb(), COLLECTION, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },
  async create(record) {
    const { addDoc, collection } = await this.lib();
    const ref = await addDoc(collection(await getWebDb(), COLLECTION), record);
    return { id: ref.id, ...record };
  },
  async update(id, changes) {
    const { doc, getDoc, updateDoc } = await this.lib();
    const ref = doc(await getWebDb(), COLLECTION, id);
    if (!(await getDoc(ref)).exists()) return null;
    await updateDoc(ref, changes);
    const snap = await getDoc(ref);
    return { id: snap.id, ...snap.data() };
  },
  async remove(id) {
    const { deleteDoc, doc, getDoc } = await this.lib();
    const ref = doc(await getWebDb(), COLLECTION, id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    await deleteDoc(ref);
    return { id: snap.id, ...snap.data() };
  },
  async ping() {
    const { collection, getDocs, limit, query } = await this.lib();
    await getDocs(query(collection(await getWebDb(), COLLECTION), limit(1)));
  },
};

function backend() {
  const mode = getFirebaseMode();
  if (mode === "admin") return adminRepository;
  if (mode === "web") return webRepository;
  throw missingConfigError();
}

/** Data access for the Firestore "tasks" collection; adds timestamps and picks the configured connection. */
export const firestoreTaskRepository = {
  findAll: () => backend().findAll(),
  findById: (id) => backend().findById(id),
  create(data) {
    const now = new Date().toISOString();
    return backend().create({ ...data, createdAt: now, updatedAt: now });
  },
  update: (id, data) => backend().update(id, { ...data, updatedAt: new Date().toISOString() }),
  remove: (id) => backend().remove(id),
  ping: () => backend().ping(),
};
