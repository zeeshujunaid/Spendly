import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";

import { onAuthStateChanged, signOut } from "firebase/auth";

import {
  doc,
  collection,
  getDoc,
  setDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import * as Crypto from "expo-crypto";

import { auth, firestore } from "../Utils/Firebase";

const AuthContext = createContext(null);

const MAX_CARDS = 3;

const INVITE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const CARD_TYPES = {
  personal: {
    title: "Personal Expense",
    icon: "account-outline",
    color: "#A8E02F",
    pill: "#C6F25E",
    text: "#12261C",
    muted: "#4A6B24",
  },

  family: {
    title: "Family Expense",
    icon: "account-group-outline",
    color: "#FFD60A",
    pill: "#FFE55C",
    text: "#2B2400",
    muted: "#7A6A00",
  },

  savings: {
    title: "Saving Goals",
    icon: "piggy-bank-outline",
    color: "#8BC5FF",
    pill: "#B8DCFF",
    text: "#102D4A",
    muted: "#416B91",
  },
};

// Generate a random 16-character invite code
async function generateInviteCode() {
  const bytes = await Crypto.getRandomBytesAsync(16);

  return Array.from(bytes)
    .map((byte) => INVITE_CHARS[byte % INVITE_CHARS.length])
    .join("");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // =====================================
  // AUTH + USER LISTENER
  // =====================================

  useEffect(() => {
    let unsubscribeUserDoc;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
        unsubscribeUserDoc = null;
      }

      setUser(currentUser);
      setUserData(null);

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const userRef = doc(firestore, "users", currentUser.uid);

      try {
        const userSnapshot = await getDoc(userRef);

        if (!userSnapshot.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            name: currentUser.displayName || "",
            email: currentUser.email || "",
            familyId: null,
            cards: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        unsubscribeUserDoc = onSnapshot(
          userRef,
          (snapshot) => {
            if (snapshot.exists()) {
              setUserData({
                id: snapshot.id,
                ...snapshot.data(),
              });
            } else {
              setUserData(null);
            }

            setLoading(false);
          },
          (error) => {
            console.log("User listener error:", error);
            setLoading(false);
          },
        );
      } catch (error) {
        console.log("User fetch error:", error);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();

      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
      }
    };
  }, []);

  // =====================================
  // ADD PERSONAL / SAVINGS CARD
  // =====================================

  const addCard = useCallback(
    async (type) => {
      if (!user) {
        throw new Error("Please login first.");
      }

      if (!CARD_TYPES[type]) {
        throw new Error("Invalid card type.");
      }

      if (type === "family") {
        throw new Error("Use createFamily or joinFamily for Family Expense.");
      }

      const userRef = doc(firestore, "users", user.uid);

      return await runTransaction(firestore, async (transaction) => {
        const snapshot = await transaction.get(userRef);

        if (!snapshot.exists()) {
          throw new Error("User profile not found.");
        }

        const data = snapshot.data();
        const existingCards = Array.isArray(data.cards) ? data.cards : [];

        if (existingCards.some((card) => card.type === type)) {
          return {
            success: false,
            message: "This card already exists.",
          };
        }

        if (existingCards.length >= MAX_CARDS) {
          return {
            success: false,
            message: "You can add maximum 3 cards.",
          };
        }

        transaction.update(userRef, {
          cards: [
            ...existingCards,
            {
              type,
              name: CARD_TYPES[type].title,
              enabled: true,
            },
          ],
          updatedAt: serverTimestamp(),
        });

        return {
          success: true,
          message: "Card added successfully.",
        };
      });
    },
    [user],
  );

  // =====================================
  // CREATE FAMILY
  // =====================================

  const createFamily = useCallback(
    async (familyName) => {
      if (!user) {
        throw new Error("Please login first.");
      }

      const cleanName = familyName.trim();

      if (!cleanName) {
        throw new Error("Please enter a family name.");
      }

      const userRef = doc(firestore, "users", user.uid);
      const familyRef = doc(collection(firestore, "families"));
      // Generate code and check for collision
      let inviteCode;
      let inviteRef;
      let inviteSnapshot;

      for (let attempt = 0; attempt < 5; attempt++) {
        inviteCode = await generateInviteCode();
        inviteRef = doc(firestore, "familyInvites", inviteCode);
        inviteSnapshot = await getDoc(inviteRef);

        if (!inviteSnapshot.exists()) break;

        inviteCode = null;
      }

      if (!inviteCode) {
        throw new Error("Could not generate an invite code. Try again.");
      }

      const memberRef = doc(
        firestore,
        "families",
        familyRef.id,
        "members",
        user.uid,
      );

      await runTransaction(firestore, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);
        const inviteCheck = await transaction.get(inviteRef);

        if (!userSnapshot.exists()) {
          throw new Error("User profile not found.");
        }

        if (inviteCheck.exists()) {
          throw new Error("Invite code already exists. Please try again.");
        }

        const data = userSnapshot.data();
        const existingCards = Array.isArray(data.cards) ? data.cards : [];

        if (data.familyId) {
          throw new Error("You already belong to a family.");
        }

        if (existingCards.some((card) => card.type === "family")) {
          throw new Error("Family card already exists in your account.");
        }

        if (existingCards.length >= MAX_CARDS) {
          throw new Error("You can add maximum 3 cards.");
        }

        transaction.set(familyRef, {
          name: cleanName,
          hostId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        transaction.set(memberRef, {
          uid: user.uid,
          role: "host",
          joinedAt: serverTimestamp(),
        });

        transaction.set(inviteRef, {
          familyId: familyRef.id,
          active: true,
          createdAt: serverTimestamp(),
        });

        transaction.update(userRef, {
          familyId: familyRef.id,
          cards: [
            ...existingCards,
            {
              type: "family",
              name: CARD_TYPES.family.title,
              familyId: familyRef.id,
              enabled: true,
            },
          ],
          updatedAt: serverTimestamp(),
        });
      });

      return {
        success: true,
        familyId: familyRef.id,
        inviteCode,
        message: "Family created successfully.",
      };
    },
    [user],
  );

  // =====================================
  // JOIN FAMILY USING INVITE CODE
  // =====================================

  const joinFamily = useCallback(
    async (enteredCode) => {
      if (!user) {
        throw new Error("Please login first.");
      }

      const inviteCode = enteredCode.trim().toUpperCase().replace(/[\s-]/g, "");

      if (!inviteCode || inviteCode.length !== 16) {
        throw new Error("Please enter a valid invite code.");
      }

      const userRef = doc(firestore, "users", user.uid);
      const inviteRef = doc(firestore, "familyInvites", inviteCode);

      return await runTransaction(firestore, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);
        const inviteSnapshot = await transaction.get(inviteRef);

        if (!userSnapshot.exists()) {
          throw new Error("User profile not found.");
        }

        if (!inviteSnapshot.exists()) {
          throw new Error("Invalid invite code.");
        }

        const data = userSnapshot.data();
        const invite = inviteSnapshot.data();

        if (data.familyId) {
          throw new Error("You already belong to a family.");
        }

        if (!invite.active || !invite.familyId) {
          throw new Error("This invite code is no longer active.");
        }

        const existingCards = Array.isArray(data.cards) ? data.cards : [];

        if (existingCards.some((card) => card.type === "family")) {
          throw new Error("Family card already exists.");
        }

        if (existingCards.length >= MAX_CARDS) {
          throw new Error("You can add maximum 3 cards.");
        }

        const familyRef = doc(firestore, "families", invite.familyId);
        const familySnapshot = await transaction.get(familyRef);

        if (!familySnapshot.exists()) {
          throw new Error("Family does not exist.");
        }

        const memberRef = doc(
          firestore,
          "families",
          invite.familyId,
          "members",
          user.uid,
        );

        const memberSnapshot = await transaction.get(memberRef);

        if (memberSnapshot.exists()) {
          throw new Error("You are already a member of this family.");
        }

        transaction.set(memberRef, {
          uid: user.uid,
          role: "member",
          inviteCode: inviteCode,
          joinedAt: serverTimestamp(),
        });

        transaction.update(userRef, {
          familyId: invite.familyId,
          cards: [
            ...existingCards,
            {
              type: "family",
              name: CARD_TYPES.family.title,
              familyId: invite.familyId,
              enabled: true,
            },
          ],
          updatedAt: serverTimestamp(),
        });

        return {
          success: true,
          familyId: invite.familyId,
          familyName: familySnapshot.data().name,
          message: "You joined the family successfully.",
        };
      });
    },
    [user],
  );

  // =====================================
  // LOGOUT
  // =====================================

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  // =====================================
  // SHARED CONTEXT VALUES
  // =====================================

  const cards = useMemo(() => {
    if (!Array.isArray(userData?.cards)) {
      return [];
    }

    return userData.cards.filter(
      (card) => card.enabled !== false && CARD_TYPES[card.type],
    );
  }, [userData]);

  const value = useMemo(
    () => ({
      user,
      userData,
      cards,
      loading,
      addCard,
      createFamily,
      joinFamily,
      logout,
    }),
    [user, userData, cards, loading, addCard, createFamily, joinFamily, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
