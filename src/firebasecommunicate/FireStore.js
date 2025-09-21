import { db, auth } from './firebase';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword
} from 'firebase/auth';

const FireStoreService = { 
  // =========================
  // USERS
  // =========================
  createUser: async ({ name, email, phone, password, role = 'user' }) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log('✅ Firebase Auth user created:', user.uid);

      await updateProfile(user, { displayName: name });
      console.log('✅ Display name updated:', name);

      const userData = {
        uid: user.uid,
        name,
        email,
        phone,
        role,
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, 'users', user.uid), userData);
      console.log('✅ Firestore user document created:', userData);

      return { success: true, uid: user.uid, data: userData };
    } catch (err) {
      console.error('❌ Error creating user:', err);
      return { success: false, error: err.message };
    }
  },

  loginUser: async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ Login successful:', userCredential.user.uid);
      return { success: true, uid: userCredential.user.uid };
    } catch (err) {
      console.error('❌ Login error:', err);
      return { success: false, error: err.message };
    }
  },

  getUserByEmail: async (email) => {
    try {
      const q = query(collection(db, 'users'), where('email', '==', email));
      const snapshot = await getDocs(q);
      return snapshot.empty ? null : snapshot.docs[0].data();
    } catch (err) {
      console.error('❌ Error fetching user by email:', err);
      return null;
    }
  },

  getUserRole: async (uid) => {
    try {
      const userRef = doc(db, 'users', uid);
      const snapshot = await getDoc(userRef);
      if (!snapshot.exists()) throw new Error('User not found');
      return { success: true, role: snapshot.data().role };
    } catch (err) {
      console.error('❌ Error getting user role:', err);
      return { success: false, error: err.message };
    }
  },

  updateUserRole: async (uid, role) => {
    try {
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, { role });
      console.log(`✅ Updated user ${uid} role to ${role}`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error updating user role:', err);
      return { success: false, error: err.message };
    }
  },

  deleteUser: async (uid) => {
    try {
      await deleteDoc(doc(db, 'users', uid));
      console.log(`✅ Deleted user ${uid}`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error deleting user:', err);
      return { success: false, error: err.message };
    }
  },

  getAllUsers: async () => {
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      return snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('❌ Error fetching all users:', err);
      return [];
    }
  },

  getUserProfile: async (uid) => {
    try {
      const userRef = doc(db, 'users', uid);
      const snapshot = await getDoc(userRef);
      if (!snapshot.exists()) throw new Error('User not found');
      return { success: true, data: snapshot.data() };
    } catch (err) {
      console.error('❌ Error fetching user profile:', err);
      return { success: false, error: err.message };
    }
  },

  // =========================
  // BOOKINGS
  // =========================
  addBooking: async (userId, bookingData) => {
    try {
      const bookingId = doc(collection(db, 'bookings')).id;

      if (!bookingData.contractorId && bookingData.contractor?.id) {
        bookingData.contractorId = bookingData.contractor.id;
      } else if (!bookingData.contractorId && bookingData.contractor) {
        const q = query(collection(db, 'contractors'), where('name', '==', bookingData.contractor));
        const snap = await getDocs(q);
        bookingData.contractorId = snap.empty ? null : snap.docs[0].id;
      } else if (!bookingData.contractorId) {
        bookingData.contractorId = null;
      }

      const newBooking = {
        ...bookingData,
        userId,
        status: 'Pending',
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, 'bookings', bookingId), newBooking);
      await setDoc(doc(db, 'users', userId, 'bookings', bookingId), newBooking);

      console.log(`✅ Booking ${bookingId} created for user ${userId}`);
      return { success: true, bookingId, data: newBooking };
    } catch (err) {
      console.error('❌ Error adding booking:', err);
      return { success: false, error: err.message };
    }
  },

  updateBookingStatus: async (bookingId, userId, status) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status });
      await updateDoc(doc(db, 'users', userId, 'bookings', bookingId), { status });
      console.log(`✅ Booking ${bookingId} status updated to ${status}`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error updating booking status:', err);
      return { success: false, error: err.message };
    }
  },

  deleteBooking: async (bookingId, userId) => {
    try {
      await deleteDoc(doc(db, 'bookings', bookingId));
      await deleteDoc(doc(db, 'users', userId, 'bookings', bookingId));
      console.log(`✅ Booking ${bookingId} deleted`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error deleting booking:', err);
      return { success: false, error: err.message };
    }
  },

  clearUserBookings: async (userId) => {
    try {
      const userBookingsRef = collection(db, 'users', userId, 'bookings');
      const userSnapshot = await getDocs(userBookingsRef);
      const batch = writeBatch(db);
      userSnapshot.forEach(docSnap => batch.delete(docSnap.ref));
      await batch.commit();

      const topQuery = query(collection(db, 'bookings'), where('userId', '==', userId));
      const topSnapshot = await getDocs(topQuery);
      const topBatch = writeBatch(db);
      topSnapshot.forEach(docSnap => topBatch.delete(docSnap.ref));
      await topBatch.commit();

      console.log(`✅ Cleared all bookings for user ${userId}`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error clearing user bookings:', err);
      return { success: false, error: err.message };
    }
  },

  getUserBookings: async (userId) => {
    try {
      const userBookingsRef = collection(db, 'users', userId, 'bookings');
      const snapshot = await getDocs(userBookingsRef);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('❌ Error fetching user bookings:', err);
      return [];
    }
  },

  // =========================
  // CONTRACTORS
  // =========================
  addContractor: async (contractorData) => {
    try {
      const contractorId = doc(collection(db, 'contractors')).id;
      const data = {
        ...contractorData,
        id: contractorId,
        createdAt: serverTimestamp(),
        beforeImage: contractorData.beforeImage || null,
        afterImage: contractorData.afterImage || null,
        reviews: contractorData.reviews || []
      };
      await setDoc(doc(db, 'contractors', contractorId), data);
      console.log(`✅ Contractor ${contractorId} added`);
      return { success: true, contractorId, data };
    } catch (err) {
      console.error('❌ Error adding contractor:', err);
      return { success: false, error: err.message };
    }
  },

  getContractors: async () => {
    try {
      const snapshot = await getDocs(collection(db, 'contractors'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('❌ Error fetching contractors:', err);
      return [];
    }
  },

  getContractorById: async (id) => {
    try {
      const snap = await getDoc(doc(db, 'contractors', id));
      if (!snap.exists()) throw new Error('Contractor not found');
      return { success: true, data: { id: snap.id, ...snap.data() } };
    } catch (err) {
      console.error('❌ Error fetching contractor:', err);
      return { success: false, error: err.message };
    }
  },

  updateContractor: async (id, data) => {
    try {
      const ref = doc(db, 'contractors', id);
      await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
      const updated = await getDoc(ref);
      return { success: true, data: { id: updated.id, ...updated.data() } };
    } catch (err) {
      console.error('❌ Error updating contractor:', err);
      return { success: false, error: err.message };
    }
  },

  deleteContractor: async (id) => {
    try {
      await deleteDoc(doc(db, 'contractors', id));
      console.log(`✅ Contractor ${id} deleted`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error deleting contractor:', err);
      return { success: false, error: err.message };
    }
  },

  addContractorReview: async (id, review) => {
    try {
      const ref = doc(db, 'contractors', id);
      await updateDoc(ref, { reviews: arrayUnion({ ...review, createdAt: serverTimestamp() }) });
      console.log(`✅ Added review for contractor ${id}`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error adding review:', err);
      return { success: false, error: err.message };
    }
  },

  deleteContractorReview: async (id, reviewObject) => {
    try {
      const ref = doc(db, 'contractors', id);
      await updateDoc(ref, { reviews: arrayRemove(reviewObject) });
      console.log(`✅ Deleted review for contractor ${id}`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error deleting review:', err);
      return { success: false, error: err.message };
    }
  },

  // =========================
  // USER REVIEWS + BEFORE/AFTER IMAGES
  // =========================
  addUserReviewBF: async ({
    contractorId,
    userId,
    userName,
    serviceName,
    reviewText,
    starRating,
    beforeImageURL,
    afterImageURL
  }) => {
    try {
      // ✅ Enforce all fields: throw if any required field is missing
      if (
        !contractorId || !userId || !userName || !serviceName ||
        !reviewText || starRating == null ||
        !beforeImageURL || !afterImageURL
      ) {
        throw new Error('All fields including beforeImageURL and afterImageURL are required');
      }

      const reviewId = doc(collection(db, 'userReviewsBF')).id;
      const reviewData = {
        contractorId,
        userId,
        userName,
        serviceName,
        reviewText,
        starRating,
        beforeImageURL,
        afterImageURL,
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'userReviewsBF', reviewId), reviewData);
      console.log(`✅ Added user review with images in ONE doc: ${reviewId}`);
      return { success: true, reviewId, data: reviewData };
    } catch (err) {
      console.error('❌ Error adding user review BF:', err);
      return { success: false, error: err.message };
    }
  },

  updateUserReviewBF: async (reviewId, updates) => {
    try {
      const ref = doc(db, 'userReviewsBF', reviewId);
      await updateDoc(ref, { ...updates, updatedAt: serverTimestamp() });
      console.log(`✅ Updated user review BF ${reviewId}`);
      return { success: true };
    } catch (err) {
      console.error('❌ Error updating user review BF:', err);
      return { success: false, error: err.message };
    }
  },

  getUserReviewsBF: async (contractorId) => {
    try {
      const q = query(collection(db, 'userReviewsBF'), where('contractorId', '==', contractorId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('❌ Error fetching user reviews BF:', err);
      return [];
    }
  }
};

export default FireStoreService;
