console.log("At top of points.js");

import { doc, getDoc, getDocs, collection } from 'https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js';

const directoryContainer = document.getElementById("points-container");

export const setupPoints = async (db, user) => {
    let html = '';
    
    console.log('setupPoints running');
    
    if (user == null) {
        html = `
            <h2>Login to view points</h2>
        `;
    } else {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            const points = userSnap.data().points;
            console.log(points);
            html = `
                <h2>You have ${points.total} total points</h2>
            `; 
            console.log(typeof points);
            for (const [key, value] of Object.entries(points)) {
                if (key == "total") {
                    continue;
                }
                html += `
                    <p>${key}: ${value}</p>
                `;
            }
        } else {
            html = `
                <h2>Points page under construction</h2>
            `; 
        }
    }
    directoryContainer.innerHTML = html;
}