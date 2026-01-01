import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ==========================================
// 1. FIREBASE CONFIGURATION (ใช้ข้อมูลจากรูปของคุณ)
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyBNMcai4NMzCVfs0j0lge3LKoqcFkiOP5A",
    authDomain: "jellyforyou-12a8c.firebaseapp.com",
    projectId: "jellyforyou-12a8c",
    storageBucket: "jellyforyou-12a8c.firebasestorage.app",
    messagingSenderId: "756966002548",
    appId: "1:756966002548:web:9a62325625cc8ce8072621"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// Global Variables & Progress State
window.allGoals = [];
window.userName = "";
window.selectedMagicItem = "";
window.myPrideList = [];

// วัตถุที่ใช้เซฟลง Cloud
window.currentProgress = {
    step: 1,
    userName: "",
    goals: [],
    prideList: [],
    selectedItem: ""
};

// ==========================================
// 2. AUTH & DATABASE LOGIC (เซฟ/โหลด)
// ==========================================
window.login = () => signInWithPopup(auth, provider);
window.logout = () => signOut(auth).then(() => location.reload());

onAuthStateChanged(auth, async (user) => {
    const loginBtn = document.getElementById('login-btn');
    const userInfo = document.getElementById('user-info');
    if (user) {
        loginBtn.classList.add('hidden');
        userInfo.classList.remove('hidden');
        document.getElementById('user-pic').src = user.photoURL;
        document.getElementById('user-name').innerText = user.displayName;
        await loadUserData(user.uid); // โหลดข้อมูลเก่าทันทีที่ล็อกอิน
    } else {
        loginBtn.classList.remove('hidden');
        userInfo.classList.add('hidden');
    }
});

async function saveUserData() {
    if (!auth.currentUser) return;
    try {
        // อัปเดตข้อมูลล่าสุดก่อนเซฟ
        window.currentProgress.goals = window.allGoals;
        window.currentProgress.userName = window.userName;
        window.currentProgress.selectedItem = window.selectedMagicItem;
        window.currentProgress.prideList = window.myPrideList;

        await setDoc(doc(db, "users", auth.currentUser.uid), window.currentProgress);
        console.log("Auto-saved ✨");
    } catch (e) { console.error("Save Error:", e); }
}

async function loadUserData(uid) {
    const docSnap = await getDoc(doc(db, "users", uid));
    if (docSnap.exists()) {
        const data = docSnap.data();
        window.currentProgress = data;
        window.allGoals = data.goals || [];
        window.userName = data.userName || "";
        window.selectedMagicItem = data.selectedItem || "";
        window.myPrideList = data.prideList || [];

        renderLiveList();
        renderPrideList();

        // วาร์ปไปหน้าล่าสุด (ถ้าไม่ใช่หน้าแรก)
        if (data.step > 1 && data.step !== 'F6') {
            jumpToStep(data.step);
        }
    }
}

function jumpToStep(stepID) {
    document.querySelectorAll('.scene').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById('step' + stepID);
    if (target) {
        target.classList.remove('hidden');
        target.style.opacity = '1';
        // รันเอฟเฟกต์ตามหน้าที่วาร์ปไป
        if (stepID === 8) startEmotionalTyping();
        if (stepID == 12) startStep12();
        if (stepID === 'F1') startStepF1();
        if (stepID === 'F4') startStepF4();
    }
}

// ==========================================
// 3. NAVIGATION & GAME FLOW
// ==========================================
window.nextStep = (stepID) => {
    const currentScene = document.querySelector('.scene:not(.hidden)');
    if (currentScene) {
        // บันทึกหน้าปัจจุบันและเซฟ
        window.currentProgress.step = stepID;
        saveUserData();

        currentScene.style.opacity = '0';
        currentScene.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            currentScene.classList.add('hidden');
            const nextScene = document.getElementById('step' + stepID);
            
            if (nextScene) {
                nextScene.classList.remove('hidden');
                nextScene.style.opacity = '1';
                nextScene.style.transform = 'translateY(0)';

                // รัน Logic เฉพาะหน้า
                if (stepID === 8) startEmotionalTyping();
                if (stepID == 12) startStep12(); 
                if (stepID === 'F1') startStepF1(); 
                if (stepID === 'F4') startStepF4(); 
                if (stepID === 'F4-storm') startStormSequence();
                if (stepID === 'F4-action') startStormDialogue();
                if (stepID === 'Magic-use') setupMagicUI(); // แก้บั๊กหน้าว่าง

                if (stepID == 7 || stepID == 10 || stepID == 'F6') shootConfetti();
            }
        }, 500);
    }
};

// --- Step 8: Emotional Lines ---
async function startEmotionalTyping() {
    const emotionalLines = ["ปีนี้เก่งมาก หนักแค่ไหนก็ผ่านมาได้", "ก่อนจะไปปีหน้า…", "อยู่เล่นกับเรานิดนึงไหม"];
    for(let i=1; i<=3; i++) document.getElementById(`type-${i}`).innerText = "";
    document.getElementById('go-together-btn').classList.add('hidden');
    for (let i = 1; i <= 3; i++) {
        await typeWriterEffect(`type-${i}`, emotionalLines[i-1], 100);
        await new Promise(r => setTimeout(r, 600));
    }
    document.getElementById('go-together-btn').classList.remove('hidden');
}

// --- Step 11: Submit Name ---
window.submitName = () => {
    const input = document.getElementById('user-name-input');
    window.userName = input.value.trim() || "เธอ";
    document.getElementById('bonnie-intro-text').innerText = 
        `สวัสดีคั้บคุณ ${window.userName} เราชื่อบอนนี่ รับหน้าที่เป็นไกด์นำทางของวันนี้`;
    window.nextStep('11-intro');
};

// --- Step 12: Fantasy Intro ---
async function startStep12() {
    const lines = ["อันนี้ความลับห้ามบอกใครนะ", "ความจริงบอนนี่เนี่ยเป็น ผู้พิทักษ์แมวอ้วน", "คอยดูแลสิ่งเล็กๆ เพื่อให้อาณาจักรสงบสุข"];
    const container = document.getElementById('narrative-text');
    container.innerHTML = "";
    for (const line of lines) {
        const p = document.createElement('p');
        p.style.marginBottom = "15px";
        container.appendChild(p);
        await typeWriterEffect(p, line, 70);
        await new Promise(r => setTimeout(r, 800));
    }
    document.getElementById('narrative-next-btn').classList.remove('hidden');
}

// --- Step F1: ประตูเวทมนตร์ ---
function startStepF1() {
    createStars(); 
    const dialogue = document.getElementById('bonnie-dialogue');
    setTimeout(() => {
        dialogue.innerText = "ประตูบานนี้ไม่ได้ล็อกนะ มันแค่เปิดช้าน่ะ";
        document.getElementById('choice-container').classList.remove('hidden');
    }, 2000);
}

window.handleChoice = (type) => {
    const dialogue = document.getElementById('bonnie-dialogue');
    const choiceBtn = document.getElementById('choice-container');
    if (type === 'slow') {
        updateDialogue('bonnie-dialogue', "ปกติประตูบานนี้ไม่ค่อยเปิดหรอก แต่วันนี้...");
        choiceBtn.innerHTML = "";
        dialogue.onclick = () => {
            updateDialogue('bonnie-dialogue', "เรามาด้วยกันนี่นา");
            dialogue.onclick = () => {
                dialogue.onclick = null;
                dialogue.innerHTML = "<span>เรามาด้วยกันนี่นา</span>"; 
                choiceBtn.innerHTML = `
                    <button class="choice-btn" onclick="bonnieTalk('answer1')">งั้นไปด้วยกัน</button>
                    <button class="choice-btn" onclick="bonnieTalk('answer1')">ขอบคุณที่พามานะ</button>
                `;
            };
        };
    }
};

window.bonnieTalk = (step) => {
    const dialogue = document.getElementById('bonnie-dialogue');
    const choiceBtn = document.getElementById('choice-container');
    if(step === 'answer1') {
        choiceBtn.innerHTML = "";
        updateDialogue('bonnie-dialogue', "แน่นอน... บอนนี่ไม่ปล่อยให้เดินคนเดียวอยู่แล้ว");
        dialogue.onclick = () => {
            updateDialogue('bonnie-dialogue', "รู้ไหม โลกข้างในไม่ได้เลือกคนเก่ง... มันเลือกคนเจ๋งๆ แบบเธอต่างหาก");
            dialogue.onclick = () => {
                dialogue.onclick = null;
                dialogue.innerHTML = "<span>รู้ไหม โลกข้างในไม่ได้เลือกคนเก่ง... มันเลือกคนเจ๋งๆ แบบเธอต่างหาก</span>";
                choiceBtn.innerHTML = `
                    <button class="choice-btn" onclick="nextStep('F2')">หึ่ยเขินนะ</button>
                    <button class="choice-btn" onclick="nextStep('F2')">โม้รึป่าว</button>
                `;
            };
        };
    }
};

// --- Step F3: เลือกของวิเศษ ---
window.chooseItem = (itemKey) => {
    window.selectedMagicItem = itemKey;
    const dialogue = document.getElementById('f3-dialogue');
    document.querySelector('.items-container').classList.add('hidden');
    let itemName = (itemKey === 'cloak') ? "ผ้าคลุมคืนดาว" : "ขวดแสงร่วมทาง";
    dialogue.innerText = `อืม... เลือก ${itemName} หรอ เริ่ดเลยล่ะ!`;
    saveUserData();
    setTimeout(() => nextStep('F4'), 2000);
};

// --- Step F4: Deep Talk ---
window.startStepF4 = () => {
    const cat = document.getElementById('f4-cat');
    if(cat) cat.src = 'images/fantacy_cat.png';
    updateDialogue('f4-dialogue', "ช่วงนี้เป็นยังไงบ้าง?");
    renderF4Choices([
        { text: 'โอเค', action: 'checkStatus("ok")' },
        { text: 'เหนื่อยนิดหน่อย', action: 'checkStatus("tired")' },
        { text: 'หนักอยู่', action: 'checkStatus("heavy")' }
    ]);
};

window.checkStatus = (status) => {
    const dialogue = document.getElementById('f4-dialogue');
    const cat = document.getElementById('f4-cat');
    document.getElementById('f4-choice-area').innerHTML = "";
    if (status === 'ok') {
        if(cat) cat.src = 'images/success.png';
        updateDialogue('f4-dialogue', "ดีเลยยย");
    } else {
        if(cat) cat.src = 'images/hug.png';
        updateDialogue('f4-dialogue', "โอ๋เอ๋ มากอดบลูทูธกันมามะ");
    }
    setTimeout(() => {
        if(cat) cat.src = 'images/cat_thinking.png';
        updateDialogue('f4-dialogue', "แล้วในปีที่ผ่านมามีอะไรที่ภูมิใจบ้างไหนบอกมาซิ");
        document.getElementById('f4-input-area').classList.remove('hidden');
    }, 2500);
};

window.submitPride = () => {
    const input = document.getElementById('pride-input');
    const text = input.value.trim();
    if (text === "") return;
    window.myPrideList.push(text);
    input.value = "";
    input.focus();
    renderPrideList();
    document.getElementById('pride-next-btn').classList.remove('hidden');
    updateDialogue('f4-dialogue', "เก่งมากกก ได้ข่าวว่าตอนนี้ก็เป็นครูพี่เจลแล้วนี่นา");
    saveUserData();
};

window.finishPrideSection = () => {
    document.getElementById('f4-input-area').classList.add('hidden');
    const cat = document.getElementById('f4-cat');
    const box = document.getElementById('f4-dialogue');
    if(cat) cat.src = 'images/cat_eureka.png';
    updateDialogue('f4-dialogue', `เห็นว่าคุณ ${window.userName || 'เธอ'} มีแฟนแล้วใช่ม้าาา หุหุ`);
    box.onclick = () => {
        updateDialogue('f4-dialogue', `บอนนี่เข้าใจนะ อะไรๆ ก็คงใหม่สำหรับเธออยู่`);
        box.onclick = null;
        renderF4Choices([
            { text: 'ใช่เลย', action: 'partnerTalk()' },
            { text: 'ก็มีบ้าง', action: 'partnerTalk()' }
        ]);
    };
};

window.partnerTalk = () => {
    const cat = document.getElementById('f4-cat');
    const box = document.getElementById('f4-dialogue');
    document.getElementById('f4-choice-area').innerHTML = ""; 
    if(cat) cat.src = 'images/hug.png';
    updateDialogue('f4-dialogue', "แต่รู้อะไรมั้ย...");
    box.onclick = () => {
        updateDialogue('f4-dialogue', "ไม่ว่ามองคู่ไหนเค้าเป็นยังไง แสดงออกแบบไหน แต่สำหรับบอนนี่...");
        box.onclick = () => {
            updateDialogue('f4-dialogue', "การเป็นตัวเองดีสุดแล้วเชื่อบอนนี่ เค้าชอบที่เธอเป็นเธอแบบนี้แหละ");
            box.onclick = () => {
                if(cat) cat.src = 'images/success.png';
                updateDialogue('f4-dialogue', "แหะๆ บอนนี่เผลอชวนดี้บทอล์ค ไปกันต่อเร็ววว");
                box.onclick = null;
                renderF4Choices([{ text: 'ไปกันต่อ ✨', action: "nextStep('F4-storm')" }]);
            };
        };
    };
};

// --- Storm & Action ---
async function startStormSequence() {
    const container = document.getElementById('storm-narrative');
    document.body.classList.add('storm-active'); 
    const lines = ["ทุ่งดาวเริ่มเปลี่ยน...", "ดาวไม่ลอยนิ่งเหมือนเดิม", "มีลมแรงขึ้นแบบไม่มีสัญญาณเตือน!"];
    for (let line of lines) {
        const p = document.createElement('p');
        p.className = "typewriter-text";
        container.appendChild(p);
        await typeWriterEffect(p, line, 70);
        await new Promise(r => setTimeout(r, 1000));
    }
    setTimeout(() => {
        document.body.classList.remove('storm-active');
        nextStep('F4-action');
    }, 1000);
}

window.startStormDialogue = () => {
    const dialogue = document.getElementById('storm-dialogue');
    updateDialogue('storm-dialogue', "เดี๋ยวนะ… ปกติทุ่งดาวไม่ควรจะเสียงดังขนาดนี้");
    dialogue.onclick = () => {
        updateDialogue('storm-dialogue', "โอ้โห… อันนี้ไม่อยู่ในแผนแน่! พายุแรงมาก");
        dialogue.onclick = () => {
            dialogue.onclick = null;
            dialogue.innerHTML = "<span>โอ้โห… อันนี้ไม่อยู่ในแผนแน่! พายุแรงมาก</span>";
            renderStormChoices([
                { text: 'เธอโอเคไหม', action: "nextStep('Magic-use')" },
                { text: 'ต้องผ่านตรงนี้ไปก่อนไม่งั้นเดินต่อไม่ได้เลย', action: "nextStep('Magic-use')" }
            ]);
        };
    };
};

function setupMagicUI() {
    const itemImg = document.getElementById('magic-item-img');
    const itemNameEl = document.getElementById('magic-item-name');
    const useBtn = document.getElementById('use-item-btn');
    if (window.selectedMagicItem === 'cloak') {
        itemImg.src = "images/magic1.png";
        itemNameEl.innerText = "🌙 ผ้าคลุมคืนดาว";
    } else {
        itemImg.src = "images/magic2.png";
        itemNameEl.innerText = "✨ ขวดแสงร่วมทาง";
    }
    useBtn.onclick = () => runMagicSequence();
}

async function runMagicSequence() {
    nextStep('Magic-result');
    const container = document.getElementById('magic-result-text');
    container.innerHTML = "";
    const magicBG = document.getElementById('stepMagic-result');
    magicBG.style.backgroundImage = "url('images/bg5.png')";
    let lines = (window.selectedMagicItem === 'cloak') ? 
        ["ผ้าคลุมคืนดาวเริ่มปลิวเอง", "คลุมทั้งคุณและบอนนี่..."] : 
        ["ขวดแสงสั่นเบา ๆ แสงลอยออกมา", "เชื่อมช่องว่างเป็น สะพานแสง"];
    for (let l of lines) {
        const p = document.createElement('p');
        p.className = "typewriter-text";
        container.appendChild(p);
        await typeWriterEffect(p, l, 60);
        await new Promise(r => setTimeout(r, 1000));
    }
    const btn = document.createElement('button');
    btn.className = "next-btn btn-pop";
    btn.innerText = "กดเพื่อไปต่อ ✨";
    btn.onclick = () => (window.selectedMagicItem === 'cloak') ? startCloakPath() : startLightPath();
    container.appendChild(btn);
}

function startCloakPath() {
    nextStep('F5');
    const cat = document.getElementById('f5-cat');
    const dialogue = document.getElementById('f5-dialogue');
    cat.src = "images/sad_cat.png";
    updateDialogue('f5-dialogue', "ถ้าเราวิ่งฝ่ามันไป มีหวังล้มแน่ ๆ!");
    dialogue.onclick = () => {
        document.getElementById('stepF5').style.backgroundImage = "url('images/bg6.png')";
        cat.src = "images/fantacy_cat.png";
        updateDialogue('f5-dialogue', "ว้าว… แปลว่าบางอุปสรรค");
        dialogue.onclick = () => {
            updateDialogue('f5-dialogue', "ไม่ได้ต้องเอาชนะด้วยความเร็ว");
            dialogue.onclick = () => {
                cat.src = "images/sad_cat2.png"; 
                updateDialogue('f5-dialogue', "โอ๊ย แต่บอนนี่ขอลา");
                dialogue.onclick = () => startFinalEndingTalk();
            };
        };
    };
}

function startLightPath() {
    nextStep('F5');
    const cat = document.getElementById('f5-cat');
    const dialogue = document.getElementById('f5-dialogue');
    cat.src = "images/sad_cat.png";
    updateDialogue('f5-dialogue', "กระโดดคนเดียว… ไม่น่ารอดนะ");
    dialogue.onclick = () => {
        updateDialogue('f5-dialogue', "แต่แสงไม่พอถ้าถือคนเดียว บอนนี่ต้องช่วยถือปลายอีกด้าน");
        dialogue.onclick = () => {
            updateDialogue('f5-dialogue', "บอนนี่: โอเค เรามาด้วยกัน!");
            dialogue.onclick = () => {
                updateDialogue('f5-dialogue', "สะพานแสงสว่างพอดี");
                document.getElementById('stepF5').style.backgroundImage = "url('images/bg6.png')";
                cat.src = "images/success.png";
                dialogue.onclick = () => {
                    updateDialogue('f5-dialogue', "เย้ ๆ ๆ");
                    dialogue.onclick = () => {
                        cat.src = "images/hug.png";
                        updateDialogue('f5-dialogue', "อุปสรรคผ่านไปแล้ว แต่โลกกลับดูดีขึ้น");
                        dialogue.onclick = () => startFinalEndingTalk();
                    };
                };
            };
        };
    };
}

function startFinalEndingTalk() {
    const cat = document.getElementById('f5-cat');
    const dialogue = document.getElementById('f5-dialogue');
    cat.src = "images/final_cat.png";
    updateDialogue('f5-dialogue', "ยอมรับเลยนะ ตอนแรกบอนนี่ก็กลัวเหมือนกัน");
    dialogue.onclick = () => {
        cat.src = "images/fantacy_cat.png";
        updateDialogue('f5-dialogue', "แต่พอรู้ว่า ไม่ได้เดินคนเดียว");
        dialogue.onclick = () => {
            updateDialogue('f5-dialogue', "มันก็ไม่ได้น่ากลัวขนาดนั้น");
            dialogue.onclick = () => {
                updateDialogue('f5-dialogue', "แล้วมันน่ากลัวมั้ยสำหรับเธอ?");
                dialogue.onclick = null;
                document.getElementById('f5-choice-area').innerHTML = `
                    <button class="choice-btn" onclick="finishAllDialogues()">ไม่เท่าไหร่หรอก</button>
                    <button class="choice-btn" onclick="finishAllDialogues()">มีเธอก็อุ่นใจ</button>
                `;
            };
        };
    };
}

window.finishAllDialogues = () => {
    document.getElementById('f5-choice-area').innerHTML = "";
    const dialogue = document.getElementById('f5-dialogue');
    updateDialogue('f5-dialogue', "ตอนแรกบอนนี่ก็คิดว่า...");
    dialogue.onclick = () => {
        updateDialogue('f5-dialogue', "ต้องเก่ง ต้องนิ่ง ต้องไม่กลัว ถึงจะเดินต่อได้");
        dialogue.onclick = () => {
            updateDialogue('f5-dialogue', "แต่พอมีเธอเดินอยู่ตรงนี้ บอนนี่ถึงรู้ว่ากลัวได้ก็ไม่เป็นไร");
            dialogue.onclick = () => nextStep('F6');
        };
    };
};

// ==========================================
// 4. CHECKLIST & MISC
// ==========================================
window.addItem = () => {
    const input = document.getElementById('item-input');
    const text = input.value.trim();
    if (text !== "") { window.allGoals.push(text); renderLiveList(); input.value = ""; saveUserData(); }
};

window.removeItem = (index) => { window.allGoals.splice(index, 1); renderLiveList(); saveUserData(); };

window.showSummary = () => {
    if (window.allGoals.length === 0) { showModal("พิมพ์สิ่งที่อยากทำด้วยกันก่อนน้าา ✨"); return; }
    const list = document.getElementById('final-summary-list');
    list.innerHTML = "";
    window.allGoals.forEach(g => {
        const item = document.createElement('div');
        item.className = "summary-item animate-pop";
        item.textContent = "✅ " + g;
        list.appendChild(item);
    });
    window.nextStep(10);
};

window.saveToFirebase = () => { saveUserData(); showModal("บันทึกเรียบร้อยแล้ว! ✨"); };

function renderLiveList() {
    const container = document.getElementById('live-list-container');
    if(!container) return;
    container.innerHTML = "";
    window.allGoals.forEach((goal, index) => {
        const div = document.createElement('div');
        div.className = "live-item animate-pop";
        div.innerHTML = `<span>${goal}</span><button class="del-btn" onclick="removeItem(${index})">✕</button>`;
        container.prepend(div);
    });
}

function renderPrideList() {
    const container = document.getElementById('pride-list-display');
    if (!container) return;
    container.innerHTML = "";
    window.myPrideList.forEach((item) => {
        const div = document.createElement('div');
        div.className = "live-item animate-pop";
        div.innerHTML = `<span>${item}</span>`;
        container.prepend(div);
    });
}

// Helpers
function updateDialogue(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = `<span>${text}</span><span class="click-hint">กดเพื่อไปต่อ...</span>`;
}

function renderF4Choices(choices) {
    const area = document.getElementById('f4-choice-area');
    area.innerHTML = "";
    choices.forEach(c => {
        const btn = document.createElement('button');
        btn.className = "choice-btn";
        btn.innerText = c.text;
        btn.onclick = () => new Function(c.action)();
        area.appendChild(btn);
    });
}

function renderStormChoices(choices) {
    const area = document.getElementById('storm-choice-area');
    area.innerHTML = "";
    choices.forEach(c => {
        const btn = document.createElement('button');
        btn.className = "choice-btn";
        btn.innerText = c.text;
        btn.onclick = () => new Function(c.action)();
        area.appendChild(btn);
    });
}

function typeWriterEffect(target, text, speed) {
    return new Promise(resolve => {
        let i = 0;
        const el = (typeof target === 'string') ? document.getElementById(target) : target;
        el.innerText = "";
        const timer = setInterval(() => {
            el.innerText += text[i]; i++;
            if (i >= text.length) { clearInterval(timer); resolve(); }
        }, speed);
    });
}

window.toggleSnow = () => {
    const container = document.getElementById('snow-container');
    container.innerHTML = (container.innerHTML === "") ? createSnowUI() : "";
};

function createSnowUI() {
    for (let i = 0; i < 40; i++) {
        const s = document.createElement('div');
        s.className = 'snowflake'; s.innerHTML = '❄️';
        s.style.left = Math.random() * 100 + 'vw';
        s.style.animationDuration = Math.random() * 3 + 2 + 's';
        s.style.opacity = Math.random();
        document.getElementById('snow-container').appendChild(s);
    }
    return "active";
}

function createStars() {
    const container = document.getElementById('star-container');
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const star = document.createElement('div');
            star.className = 'magic-star'; star.innerHTML = '✨';
            star.style.left = Math.random() * 100 + 'vw'; star.style.top = Math.random() * 100 + 'vh';
            container.appendChild(star);
            setTimeout(() => star.remove(), 2000);
        }, i * 200);
    }
}

function shootConfetti() { confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } }); }
window.closeModal = () => document.getElementById('custom-modal').classList.add('hidden');
function showModal(msg) { document.getElementById('modal-text').innerText = msg; document.getElementById('custom-modal').classList.remove('hidden'); }
window.flipCard = () => { document.getElementById('card-inner').classList.toggle('flipped'); document.getElementById('card-next-btn').classList.remove('hidden'); };
window.flipFinalCard = () => document.getElementById('final-card-inner').classList.toggle('flipped');

window.onload = () => { createSnowUI(); };