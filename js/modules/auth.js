import { auth, googleProvider, db } from '../config/firebase.js';
import { signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

let currentUser = null;
let userProgress = {
    libroLeido: false,
    mejorPuntaje: 0
};

export function initAuth(callbacks = {}) {
    const loginBtn = document.getElementById('google-login-btn');
    const logoutBtn = document.getElementById('google-logout-btn');
    const userBadge = document.getElementById('user-profile-badge');
    const userAvatar = document.getElementById('user-avatar');
    const userName = document.getElementById('user-name');
    const bestScoreEl = document.getElementById('best-score');

    async function loadUserProgress(user) {
        const userRef = doc(db, 'usuarios', user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
            userProgress = { ...userProgress, ...snap.data() };
        } else {
            userProgress = {
                nombre: user.displayName || 'Invitado',
                email: user.email || '',
                foto: user.photoURL || '',
                libroLeido: false,
                mejorPuntaje: 0,
                ultimaConexion: new Date().toISOString()
            };
            await setDoc(userRef, userProgress);
        }

        if (bestScoreEl) {
            bestScoreEl.textContent = userProgress.mejorPuntaje || 0;
        }

        if (typeof callbacks.onProgressLoaded === 'function') {
            callbacks.onProgressLoaded(userProgress);
        }
    }

    loginBtn.addEventListener('click', async () => {
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error) {
            console.error('Error al iniciar sesión:', error);
        }
    });

    logoutBtn.addEventListener('click', async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    });

    onAuthStateChanged(auth, async (user) => {
        currentUser = user;
        if (user) {
            loginBtn.classList.add('hidden');
            userBadge.classList.remove('hidden');
            userAvatar.src = user.photoURL || 'assets/img/logo.png';
            userName.textContent = user.displayName ? user.displayName.split(' ')[0] : 'Usuario';
            await loadUserProgress(user);
        } else {
            loginBtn.classList.remove('hidden');
            userBadge.classList.add('hidden');
            userProgress = { libroLeido: false, mejorPuntaje: 0 };
            if (bestScoreEl) bestScoreEl.textContent = '0';
        }
    });
}

export async function saveBookCompleted() {
    userProgress.libroLeido = true;
    if (!currentUser) return;

    const userRef = doc(db, 'usuarios', currentUser.uid);
    await setDoc(userRef, {
        libroLeido: true,
        ultimaConexion: new Date().toISOString()
    }, { merge: true });
}

export async function saveHighScore(newScore) {
    if (newScore <= (userProgress.mejorPuntaje || 0)) return false;

    userProgress.mejorPuntaje = newScore;
    const bestScoreEl = document.getElementById('best-score');
    if (bestScoreEl) bestScoreEl.textContent = newScore;

    if (!currentUser) return true;

    const userRef = doc(db, 'usuarios', currentUser.uid);
    await setDoc(userRef, {
        nombre: currentUser.displayName || 'Invitado',
        foto: currentUser.photoURL || '',
        mejorPuntaje: newScore,
        ultimaConexion: new Date().toISOString()
    }, { merge: true });

    return true;
}

export function getUserProgress() {
    return userProgress;
}