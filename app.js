let currentUser=null;
let currentWallet=0;
let currentMatch=null;
let selectedMatch=null;
let appReady=false;

const loadingScreen=document.getElementById("loadingScreen");
const loginPage=document.getElementById("loginPage");
const app=document.getElementById("app");

const googleLoginBtn=document.getElementById("googleLoginBtn");
const logoutBtn=document.getElementById("logoutBtn");

const wallet=document.getElementById("wallet");
const walletBalance=document.getElementById("walletBalance");

const noticeText=document.getElementById("noticeText");
const rulesText=document.getElementById("rulesText");

const homeMatchList=document.getElementById("homeMatchList");
const selectedMatchBox=document.getElementById("selectedMatch");
const joinedPlayers=document.getElementById("joinedPlayers");

const userName=document.getElementById("userName");
const userEmail=document.getElementById("userEmail");
const profilePhoto=document.getElementById("profilePhoto");

window.addEventListener("load",()=>{

setTimeout(()=>{

loadingScreen.style.display="none";

loginPage.classList.remove("hidden");

},1200);

});

function showApp(){

loginPage.classList.add("hidden");

app.classList.remove("hidden");

}

function hideApp(){

app.classList.add("hidden");

loginPage.classList.remove("hidden");

}

function updateWallet(balance){

currentWallet=Number(balance)||0;

if(wallet){

wallet.innerText="৳"+currentWallet;

}

if(walletBalance){

walletBalance.innerText="৳"+currentWallet;

}

}

function setNotice(text){

if(noticeText){

noticeText.innerText=text||"";

}

}

function setRules(text){

if(rulesText){

rulesText.innerText=text||"";

}

}

if(googleLoginBtn){

googleLoginBtn.onclick=()=>{

loginWithGoogle();

};

}

if(logoutBtn){

logoutBtn.onclick=()=>{

logout();

};

}

const menuButtons=document.querySelectorAll(".menu");
const pages=document.querySelectorAll(".pageView");

menuButtons.forEach(btn=>{

btn.onclick=()=>{

menuButtons.forEach(b=>b.classList.remove("active"));

btn.classList.add("active");

pages.forEach(p=>p.classList.remove("active"));

const page=document.getElementById(btn.dataset.page);

if(page){

page.classList.add("active");

}

};

});

window.showApp=showApp;
window.hideApp=hideApp;
window.updateWallet=updateWallet;
window.setNotice=setNotice;
window.setRules=setRules;
function renderMatches(matches){

if(!homeMatchList) return;

homeMatchList.innerHTML="";

matches.forEach(match=>{

const card=document.createElement("div");

card.className="matchCard";

card.innerHTML=`
<img src="${match.image||'https://placehold.co/600x300?text=Tournament'}">
<h3>${match.title}</h3>
<p>🎮 Mode : ${match.mode}</p>
<p>🗺️ Map : ${match.map}</p>
<p>👥 Slot : ${match.slot}</p>
<p>💵 Entry : ৳${match.entryFee}</p>
<p>🏆 1st : ৳${match.prize1}</p>
<p>🔥 Per Kill : ৳${match.perKill}</p>
<button class="joinBtn">JOIN MATCH</button>
`;

card.querySelector(".joinBtn").onclick=()=>{

selectedMatch=match;

showSelectedMatch(match);

document.querySelector('[data-page="matchPage"]').click();

};

homeMatchList.appendChild(card);

});

}

function showSelectedMatch(match){

if(!selectedMatchBox) return;

selectedMatchBox.innerHTML=`
<img src="${match.image||'https://placehold.co/600x300?text=Tournament'}">
<h2>${match.title}</h2>
<p>Mode : ${match.mode}</p>
<p>Map : ${match.map}</p>
<p>Entry Fee : ৳${match.entryFee}</p>
<p>Prize Pool : ৳${match.prize1+match.prize2+match.prize3+match.prize4+match.prize5}</p>
<p>Per Kill : ৳${match.perKill}</p>
<p>Players : ${match.slot}</p>
`;

}

loadMatches(renderMatches);
const joinMatchBtn=document.getElementById("joinMatchBtn");
const gameNameInput=document.getElementById("gameName");
const gameUidInput=document.getElementById("gameUid");

if(joinMatchBtn){

joinMatchBtn.onclick=async()=>{

if(!selectedMatch){

alert("Select Match First");

return;

}

const gameName=(gameNameInput.value||"").trim();
const gameUid=(gameUidInput.value||"").trim();

if(gameName===""||gameUid===""){

alert("Enter Game Name & UID");

return;

}

await joinMatch(
selectedMatch.id,
gameName,
gameUid
);

gameNameInput.value="";
gameUidInput.value="";

};

}

loadMyMatches((matches)=>{

const box=document.getElementById("myMatches");

if(!box) return;

box.innerHTML="";

matches.forEach(item=>{

box.innerHTML+=`
<div class="matchCard">
<h3>${item.gameName}</h3>
<p>UID : ${item.gameUid}</p>
<p>Status : ${item.status}</p>
</div>
`;

});

});

onSnapshot(collection(db,"joinedPlayers"),(snap)=>{

if(!joinedPlayers) return;

joinedPlayers.innerHTML="";

snap.forEach(docItem=>{

const player=docItem.data();

if(selectedMatch&&player.matchId===selectedMatch.id){

joinedPlayers.innerHTML+=`
<div class="matchCard">
<h3>${player.playerName}</h3>
<p>${player.gameName}</p>
</div>
`;

}

});

});
const depositBtn=document.getElementById("depositBtn");
const withdrawBtn=document.getElementById("withdrawBtn");

if(depositBtn){

depositBtn.onclick=async()=>{

const amount=prompt("Deposit Amount");

if(amount===null) return;

const method=prompt("Payment Method (bKash/Nagad/Rocket)");

if(method===null) return;

const number=prompt("Sender Number");

if(number===null) return;

const trx=prompt("Transaction ID");

if(trx===null) return;

await submitDeposit(
Number(amount),
method,
number,
trx
);

};

}

if(withdrawBtn){

withdrawBtn.onclick=async()=>{

const amount=prompt("Withdraw Amount");

if(amount===null) return;

const number=prompt("bKash/Nagad Number");

if(number===null) return;

await submitWithdraw(
Number(amount),
number
);

};

}

loadDepositHistory((history)=>{

const box=document.getElementById("historyList");

if(!box) return;

box.innerHTML="";

history.forEach(item=>{

box.innerHTML+=`
<div class="matchCard">
<h3>Deposit</h3>
<p>৳${item.amount}</p>
<p>${item.status}</p>
</div>
`;

});

});

loadWithdrawHistory((history)=>{

const box=document.getElementById("historyList");

if(!box) return;

history.forEach(item=>{

box.innerHTML+=`
<div class="matchCard">
<h3>Withdraw</h3>
<p>৳${item.amount}</p>
<p>${item.status}</p>
</div>
`;

});

});
loadSupportSettings((data)=>{

const supportBtn=document.getElementById("supportBtn");
const telegramBtn=document.getElementById("telegramBtn");

if(supportBtn){

supportBtn.onclick=()=>{

if(data.whatsapp){

window.open("https://wa.me/"+data.whatsapp,"_blank");

}

};

}

if(telegramBtn){

telegramBtn.onclick=()=>{

if(data.telegram){

window.open(data.telegram,"_blank");

}

};

}

});

const editProfileBtn=document.getElementById("editProfileBtn");

if(editProfileBtn){

editProfileBtn.onclick=async()=>{

if(!currentUser) return;

const newName=prompt("Enter New Name",userName.innerText);

if(!newName) return;

await updateDoc(doc(db,"users",currentUser.uid),{

name:newName

});

userName.innerText=newName;

};

}

loadSettings();

loadPaymentSettings((settings)=>{

window.paymentSettings=settings;

});

appReady=true;
const adminPage=document.getElementById("adminPage");
const adminContent=document.getElementById("adminContent");

async function openAdminPanel(){

if(!currentUser){
alert("Login First");
return;
}

const email=currentUser.email;

const password=prompt("Enter 6 Digit Admin Password");

if(password===null) return;

const ok=await verifyAdmin(email,password);

if(!ok){
alert("Access Denied");
return;
}

document.querySelectorAll(".pageView").forEach(p=>p.classList.remove("active"));

if(adminPage){
adminPage.classList.remove("hidden");
adminPage.classList.add("active");
}

loadAdminDashboard();

}

function loadAdminDashboard(){

if(!adminContent) return;

adminContent.innerHTML=`
<div class="adminGrid">
<button id="adminMatches">Matches</button>
<button id="adminUsers">Users</button>
<button id="adminDeposit">Deposits</button>
<button id="adminWithdraw">Withdraws</button>
<button id="adminNotice">Notice</button>
<button id="adminRules">Rules</button>
<button id="adminPayment">Payment</button>
<button id="adminSupport">Support</button>
</div>
<div id="adminBody"></div>
`;

}

window.openAdminPanel=openAdminPanel;
document.addEventListener("click",async(e)=>{

const body=document.getElementById("adminBody");

if(!body) return;

if(e.target.id==="adminDeposit"){

loadPendingDeposits((list)=>{

body.innerHTML="";

list.forEach(item=>{

body.innerHTML+=`
<div class="matchCard">
<h3>${item.name}</h3>
<p>৳${item.amount}</p>
<p>${item.method}</p>
<p>${item.number}</p>
<p>${item.trxId}</p>
<button onclick="approveDeposit('${item.id}','${item.uid}',${item.amount})">Approve</button>
<button onclick="rejectDeposit('${item.id}')">Reject</button>
</div>
`;

});

});

}

if(e.target.id==="adminWithdraw"){

loadPendingWithdraws((list)=>{

body.innerHTML="";

list.forEach(item=>{

body.innerHTML+=`
<div class="matchCard">
<h3>${item.name}</h3>
<p>৳${item.amount}</p>
<p>${item.number}</p>
<button onclick="approveWithdraw('${item.id}','${item.uid}',${item.amount})">Approve</button>
<button onclick="rejectWithdraw('${item.id}')">Reject</button>
</div>
`;

});

});

}

});
document.addEventListener("click",async(e)=>{

const body=document.getElementById("adminBody");

if(!body) return;

if(e.target.id==="adminNotice"){

body.innerHTML=`
<textarea id="noticeValue" placeholder="Notice"></textarea>
<button id="saveNoticeBtn">Save Notice</button>
`;

}

if(e.target.id==="adminRules"){

body.innerHTML=`
<textarea id="rulesValue" placeholder="Rules"></textarea>
<button id="saveRulesBtn">Save Rules</button>
`;

}

if(e.target.id==="saveNoticeBtn"){

const value=document.getElementById("noticeValue").value.trim();

if(value===""){
alert("Enter Notice");
return;
}

await saveNotice(value);

alert("Notice Updated");

}

if(e.target.id==="saveRulesBtn"){

const value=document.getElementById("rulesValue").value.trim();

if(value===""){
alert("Enter Rules");
return;
}

await saveRules(value);

alert("Rules Updated");

}

});
document.addEventListener("click",async(e)=>{

const body=document.getElementById("adminBody");

if(!body) return;

if(e.target.id==="adminPayment"){

body.innerHTML=`
<input id="bkashNumber" placeholder="bKash Number">
<input id="nagadNumber" placeholder="Nagad Number">
<input id="rocketNumber" placeholder="Rocket Number">
<select id="paymentMode">
<option value="manual">Manual</option>
<option value="auto">Auto (Merchant)</option>
</select>
<button id="savePaymentBtn">Save Payment Settings</button>
`;

}

if(e.target.id==="savePaymentBtn"){

await savePaymentSettings({

mode:document.getElementById("paymentMode").value,

bkashNumber:document.getElementById("bkashNumber").value.trim(),

nagadNumber:document.getElementById("nagadNumber").value.trim(),

rocketNumber:document.getElementById("rocketNumber").value.trim(),

merchantEnabled:false,

bkashAppKey:"",
bkashAppSecret:"",
bkashUsername:"",
bkashPassword:""

});

alert("Payment Settings Saved");

}

});
document.addEventListener("click",async(e)=>{

const body=document.getElementById("adminBody");

if(!body) return;

if(e.target.id==="adminSupport"){

body.innerHTML=`
<input id="supportWhatsapp" placeholder="WhatsApp Number">
<input id="supportTelegram" placeholder="Telegram Link">
<input id="supportFacebook" placeholder="Facebook Link">
<input id="supportEmail" placeholder="Support Email">
<button id="saveSupportBtn">Save Support</button>
`;

}

if(e.target.id==="saveSupportBtn"){

await saveSupportSettings({

whatsapp:document.getElementById("supportWhatsapp").value.trim(),

telegram:document.getElementById("supportTelegram").value.trim(),

facebook:document.getElementById("supportFacebook").value.trim(),

email:document.getElementById("supportEmail").value.trim()

});

alert("Support Settings Saved");

}

});
document.addEventListener("click",async(e)=>{

const body=document.getElementById("adminBody");

if(!body) return;

if(e.target.id==="adminMatches"){

body.innerHTML=`
<input type="text" id="matchTitle" placeholder="Match Title">
<input type="text" id="matchMode" placeholder="Mode">
<input type="text" id="matchMap" placeholder="Map">
<input type="number" id="matchSlot" placeholder="Player Slot">
<input type="number" id="matchEntryFee" placeholder="Entry Fee">
<input type="number" id="matchPerKill" placeholder="Per Kill Prize">
<input type="number" id="prize1" placeholder="1st Prize">
<input type="number" id="prize2" placeholder="2nd Prize">
<input type="number" id="prize3" placeholder="3rd Prize">
<input type="number" id="prize4" placeholder="4th Prize">
<input type="number" id="prize5" placeholder="5th Prize">
<input type="file" id="matchImage">
<button id="createMatchBtn">Create Match</button>
`;

}

if(e.target.id==="createMatchBtn"){

const file=document.getElementById("matchImage").files[0];

let image="";

if(file){

image=await uploadMatchImage(file);

}

await createMatch({

title:document.getElementById("matchTitle").value.trim(),
mode:document.getElementById("matchMode").value.trim(),
map:document.getElementById("matchMap").value.trim(),
slot:Number(document.getElementById("matchSlot").value),
entryFee:Number(document.getElementById("matchEntryFee").value),
perKill:Number(document.getElementById("matchPerKill").value),
prize1:Number(document.getElementById("prize1").value),
prize2:Number(document.getElementById("prize2").value),
prize3:Number(document.getElementById("prize3").value),
prize4:Number(document.getElementById("prize4").value),
prize5:Number(document.getElementById("prize5").value),
image:image

});

alert("Match Created Successfully");

}

});
document.addEventListener("click",async(e)=>{

const body=document.getElementById("adminBody");

if(!body) return;

if(e.target.id==="adminUsers"){

onSnapshot(collection(db,"users"),(snap)=>{

body.innerHTML="";

snap.forEach(userDoc=>{

const u=userDoc.data();

body.innerHTML+=`
<div class="matchCard">
<img src="${u.photo||''}" class="profileImage">
<h3>${u.name}</h3>
<p>${u.email}</p>
<p>Wallet : ৳${u.wallet||0}</p>
<p>Status : ${u.status||"active"}</p>

<input type="number" id="wallet_${u.uid}" placeholder="Amount">

<button onclick="addWallet('${u.uid}')">
Add Balance
</button>

<button onclick="cutWallet('${u.uid}')">
Cut Balance
</button>

<button onclick="banPlayer('${u.uid}')">
Ban
</button>

<button onclick="unbanPlayer('${u.uid}')">
Unban
</button>

</div>
`;

});

});

}

});

async function addWallet(uid){

const amount=Number(document.getElementById("wallet_"+uid).value);

if(amount<=0) return alert("Invalid Amount");

const ref=doc(db,"users",uid);

const snap=await getDoc(ref);

if(!snap.exists()) return;

await updateDoc(ref,{
wallet:(snap.data().wallet||0)+amount
});

alert("Balance Added");

}

async function cutWallet(uid){

const amount=Number(document.getElementById("wallet_"+uid).value);

if(amount<=0) return alert("Invalid Amount");

const ref=doc(db,"users",uid);

const snap=await getDoc(ref);

if(!snap.exists()) return;

await updateDoc(ref,{
wallet:Math.max(0,(snap.data().wallet||0)-amount)
});

alert("Balance Updated");

}

async function banPlayer(uid){

await updateDoc(doc(db,"users",uid),{
status:"banned"
});

alert("Player Banned");

}

async function unbanPlayer(uid){

await updateDoc(doc(db,"users",uid),{
status:"active"
});

alert("Player Unbanned");

}

window.addWallet=addWallet;
window.cutWallet=cutWallet;
window.banPlayer=banPlayer;
window.unbanPlayer=unbanPlayer;
function formatDate(time){

if(!time) return "";

const date=time.toDate?time.toDate():new Date(time);

return date.toLocaleDateString()+" "+date.toLocaleTimeString();

}

function showToast(message){

const toast=document.createElement("div");

toast.style.position="fixed";
toast.style.left="50%";
toast.style.bottom="90px";
toast.style.transform="translateX(-50%)";
toast.style.background="#ff9800";
toast.style.color="#000";
toast.style.padding="12px 20px";
toast.style.borderRadius="10px";
toast.style.fontWeight="700";
toast.style.zIndex="999999";

toast.innerText=message;

document.body.appendChild(toast);

setTimeout(()=>{

toast.remove();

},2500);

}

window.addEventListener("online",()=>{

showToast("Internet Connected");

});

window.addEventListener("offline",()=>{

showToast("No Internet Connection");

});

setInterval(()=>{

if(currentUser){

const ref=doc(db,"users",currentUser.uid);

onSnapshot(ref,(snap)=>{

if(snap.exists()){

const data=snap.data();

if(data.wallet!==currentWallet){

updateWallet(data.wallet);

}

}

});

}

},5000);

console.log("FF TOURNAMENT BD APP READY");
window.addEventListener("load",()=>{

if(typeof loadMatches==="function"){
loadMatches(renderMatches);
}

if(typeof loadSettings==="function"){
loadSettings();
}

if(typeof loadPaymentSettings==="function"){
loadPaymentSettings((settings)=>{
window.paymentSettings=settings;
});
}

if(typeof loadSupportSettings==="function"){
loadSupportSettings((settings)=>{
window.supportSettings=settings;
});
}

});

document.addEventListener("visibilitychange",()=>{

if(document.visibilityState==="visible"){

if(typeof loadMatches==="function"){
loadMatches(renderMatches);
}

}

});

window.onerror=function(msg,url,line,col,error){

console.error(msg,line,col);

return false;

};

window.onunhandledrejection=function(e){

console.error(e.reason);

};

console.log("FF TOURNAMENT BD Loaded Successfully");