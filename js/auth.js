// Import the functions you need from the SDKs you need
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import { 
    collection, getDocs, doc, setDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import { setupEvents, setupAttendingEvents, setupFavoriteEvents, setupUI } from './script.js';
import { setupUsers } from './directory.js';
import { setupPoints } from './points.js';
import { setupProfile } from './profile.js';
import { db, auth } from './firebase.js';

var uid = null;

const profileBody = document.getElementById("profileBody");


const rsvp_filter = document.getElementById("rsvped_filter");
var rsvp_filter_state = false;

const favorite_filter = document.getElementById("favorite_filter");
var favorite_filter_state = false;

if (document.getElementById('eventsList')) {
    const events = collection(db, 'events');
    const q = query(events, orderBy("DayTime", "asc"));
    getDocs(q).then((snapshot => {
        setupEvents(snapshot.docs, uid);
    }))


    favorite_filter.addEventListener('click', function() {
        if (rsvp_filter_state) {
            alert("Can only filter by favorite or attending");
        } else if (!favorite_filter_state) {
            if (uid != null) {
                this.style.backgroundColor = '#DCF7E9';
                this.style.color = '#107953';
                favorite_filter_state = true;
                const events = collection(db, 'events');
                const q = query(events, orderBy("DayTime", "asc"));
                getDocs(q).then((snapshot => {
                    setupFavoriteEvents(snapshot.docs, uid);
                }))
            } else {
                alert("Login to filter by favorites");
            }
        }
        else {
            if (uid != null) {
                this.style.backgroundColor = '#E9DCF5';
                this.style.color = '#5A5377';
                favorite_filter_state = false;
                const events = collection(db, 'events');
                const q = query(events, orderBy("DayTime", "asc"));
                getDocs(q).then((snapshot => {
                    setupEvents(snapshot.docs, uid);
                }))
            } else {
                alert("Login to filter by favorites");
            }
        }
    })
    
    rsvp_filter.addEventListener('click', function() {
        if (favorite_filter_state) {
            alert("Can only filter by favorite or attending");
        } else if (!rsvp_filter_state) {
            if (uid != null) {
                this.style.backgroundColor = '#DCF7E9';
                this.style.color = '#107953';
                rsvp_filter_state = true;
                const events = collection(db, 'events');
                const q = query(events, orderBy("DayTime", "asc"));
                getDocs(q).then((snapshot => {
                    setupAttendingEvents(snapshot.docs, uid);
                }))
            } else {
                alert("Login to filter by attending");
            }
        }
        else {
            if (uid != null) {
                this.style.backgroundColor = '#E9DCF5';
                this.style.color = '#5A5377';
                rsvp_filter_state = false;
                const events = collection(db, 'events');
                const q = query(events, orderBy("DayTime", "asc"));
                getDocs(q).then((snapshot => {
                    setupEvents(snapshot.docs, uid);
                }))
            } else {
                alert("Login to filter by attending");
            }
        }
    })


}

// listen for auth status changes
auth.onAuthStateChanged(user => {
    if (user) {
        if (document.getElementById('directory-container')) {
            const users = collection(db, 'users');
            const quer = query(users, orderBy("committee", "desc"));
            getDocs(quer).then((snapshot => {
                setupUsers(snapshot.docs);
            }))
        }
        else if (document.getElementById('points-container')) {
            setupPoints(db, user);
        } else if (document.getElementById('rsvpedList')) {
            setupProfile(user.uid);
        }
        uid = user.uid;
    } else {
        if (document.getElementById('directory-container')) {
            setupUsers(null);
        }
        else if (document.getElementById('points-container')) {
            console.log('In points-container if statement');
            setupPoints(db, user);
        }

        uid = null;
    }
    setupUI(user);
})

const signup = document.getElementById("signup");

if (signup != null) {
    signup.addEventListener("click", function(event) {
    event.preventDefault();

    const em = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const commit = document.getElementById("committee").value;
    const na = document.getElementById("name").value;
    const chr = document.getElementById("chair").value;
    const net = em.split('@')[0];
    console.log(net);

    createUserWithEmailAndPassword(auth, em, password)
        .then((userCredential) => {
            // Signed up 
            const user = userCredential.user;

            setDoc(doc(db, 'users', user.uid), {
                email: em,
                netid: net,
                committee: commit,
                chair: chr,
                name: na,
                attending: {},
                favorites: {},
                points: {
                    comm_serv: 0,
                    diversity: 0,
                    evp: 0,
                    fundraising: 0,
                    gradswe: 0,
                    info_mark: 0,
                    ivp: 0,
                    mes: 0,
                    nom_com: 0,
                    outreach: 0,
                    pl: 0,
                    pres: 0,
                    recruitment: 0,
                    teamtech: 0,
                    total: 0
                }
            })
            .then(doc => {
                window.location.href = "index.html";
            });
        })
    });
}

const logout = document.getElementById("logout");
if (logout != null) {
    logout.addEventListener('click', (e) => {
        e.preventDefault();
        auth.signOut().then(() => {
            window.location.href = "../index.html";
        })
    })
}

const login = document.getElementById("login");
if (login != null) {
    login.addEventListener("click", function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => { 
            const user = userCredential.user;

            window.location.href = "index.html";
        })
        .catch((error) => {
            const errorCode = error.code;
            const errorMessage = error.message;
            alert(errorMessage);
            // ..
        });
    })
}