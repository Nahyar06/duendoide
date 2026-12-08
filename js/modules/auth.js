import { auth, googleProvider, db } from '../config/firebase.js';
import { signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

let currentUser = null;
let authChecked = false;
let userProgress = {
    libroLeido: false,
    mejorPuntaje: 0
};

export function initAuth(callbacks = {}) {
    const loginBtn = document.getElementById('google-login-btn');
    const modalLoginBtn = document.getElementById('modal-google-login-btn');
    const logoutBtn = document.getElementById('google-logout-btn');
    const userBadge = document.getElementById('user-profile-badge');
    const userAvatar = document.getElementById('user-avatar');
    const userName = document.getElementById('user-name');
    const bestScoreEl = document.getElementById('best-score');

    const welcomeModal = document.getElementById('welcome-auth-modal');
    const closeWelcomeBtn = document.getElementById('close-welcome-modal');
    const skipWelcomeBtn = document.getElementById('skip-welcome-btn');

    function hideWelcomeModal() {
        if (welcomeModal) {
            welcomeModal.classList.add('hidden');
        }
        sessionStorage.setItem('welcomePromptDismissed', 'true');
    }

    if (closeWelcomeBtn) closeWelcomeBtn.addEventListener('click', hideWelcomeModal);
    if (skipWelcomeBtn) skipWelcomeBtn.addEventListener('click', hideWelcomeModal);

    async function handleGoogleSignIn() {
        try {
            await signInWithPopup(auth, googleProvider);
            hideWelcomeModal();
        } catch (error) {
            console.error('Error al iniciar sesión:', error);
        }
    }

    if (loginBtn) loginBtn.addEventListener('click', handleGoogleSignIn);
    if (modalLoginBtn) modalLoginBtn.addEventListener('click', handleGoogleSignIn);

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                await signOut(auth);
            } catch (error) {
                console.error('Error al cerrar sesión:', error);
            }
        });
    }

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

    onAuthStateChanged(auth, async (user) => {
        currentUser = user;
        authChecked = true;

        if (user) {
            loginBtn.classList.add('hidden');
            userBadge.classList.remove('hidden');
            userAvatar.src = user.photoURL || 'assets/img/ui/logo.png';
            userName.textContent = user.displayName ? user.displayName.split(' ')[0] : 'Usuario';
            hideWelcomeModal();
            await loadUserProgress(user);
        } else {
            loginBtn.classList.remove('hidden');
            userBadge.classList.add('hidden');
            userProgress = { libroLeido: false, mejorPuntaje: 0 };
            if (bestScoreEl) bestScoreEl.textContent = '0';
        }
    });

    return {
        promptLoginIfNeeded: () => {
            const dismissed = sessionStorage.getItem('welcomePromptDismissed') === 'true';
            if (authChecked && !currentUser && !dismissed && welcomeModal) {
                welcomeModal.classList.remove('hidden');
            }
        }
    };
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