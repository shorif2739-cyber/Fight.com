import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
getAuth,
GoogleAuthProvider,
signInWithPopup,
signOut,
onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
getFirestore,
collection,
doc,
getDoc,
getDocs,
setDoc,
addDoc,
updateDoc,
deleteDoc,
query,
where,
orderBy,
limit,
serverTimestamp,
onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
getStorage,
ref,
uploadBytes,
getDownloadURL,
deleteObject
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

const firebaseConfig={
apiKey:"AIzaSyCYI54Py4ypa2E4nI7nA8SeMer7PoyivCw",
authDomain:"ff-tournament-bd-412e7.firebaseapp.com",
projectId:"ff-tournament-bd-412e7",
storageBucket:"ff-tournament-bd-412e7.firebasestorage.app",
messagingSenderId:"891553095474",
appId:"1:891553095474:web:ca006527f243a9d701c12b"
};

const app=initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);
const storage=getStorage(app);
const provider=new GoogleAuthProvider();

window.auth=auth;
window.db=db;
window.storage=storage;
window.provider=provider;
window.signInWithPopup=signInWithPopup;
window.signOut=signOut;
window.onAuthStateChanged=onAuthStateChanged;
window.collection=collection;
window.doc=doc;
window.getDoc=getDoc;
window.getDocs=getDocs;
window.setDoc=setDoc;
window.addDoc=addDoc;
window.updateDoc=updateDoc;
window.deleteDoc=deleteDoc;
window.query=query;
window.where=where;
window.orderBy=orderBy;
window.limit=limit;
window.serverTimestamp=serverTimestamp;
window.onSnapshot=onSnapshot;
window.ref=ref;
window.uploadBytes=uploadBytes;
window.getDownloadURL=getDownloadURL;
window.deleteObject=deleteObject;
async function loginWithGoogle(){

try{

const result=await signInWithPopup(auth,provider);

const user=result.user;

const userRef=doc(db,"users",user.uid);

const snap=await getDoc(userRef);

if(!snap.exists()){

await setDoc(userRef,{
uid:user.uid,
name:user.displayName||"",
email:user.email||"",
photo:user.photoURL||"",
wallet:0,
role:user.email==="shorif2739@gmail.com"?"admin":"player",
status:"active",
createdAt:serverTimestamp()
});

}

}catch(err){

alert(err.message);

}

}

async function logout(){

await signOut(auth);

}

onAuthStateChanged(auth,async(user)=>{

if(!user){

if(typeof hideApp==="function") hideApp();

return;

}

window.currentUser=user;

const userRef=doc(db,"users",user.uid);

const snap=await getDoc(userRef);

if(snap.exists()){

const data=snap.data();

window.currentWallet=data.wallet||0;

if(typeof updateWallet==="function"){

updateWallet(window.currentWallet);

}

if(typeof showApp==="function"){

showApp();

}

if(document.getElementById("userName")){

document.getElementById("userName").innerText=data.name;

}

if(document.getElementById("userEmail")){

document.getElementById("userEmail").innerText=data.email;

}

if(document.getElementById("profilePhoto")){

document.getElementById("profilePhoto").src=data.photo;

}

}

});

window.loginWithGoogle=loginWithGoogle;
window.logout=logout;
async function submitDeposit(amount,method,number,trx){

if(!currentUser) return alert("Login First");

if(amount<10) return alert("Minimum Deposit 10 Tk");

await addDoc(collection(db,"deposits"),{

uid:currentUser.uid,
name:currentUser.displayName,
email:currentUser.email,
amount:Number(amount),
method:method,
number:number,
trxId:trx,
status:"pending",
createdAt:serverTimestamp()

});

alert("Deposit Request Submitted");

}

async function submitWithdraw(amount,number){

if(!currentUser) return alert("Login First");

if(amount<150) return alert("Minimum Withdraw 150 Tk");

if(currentWallet<amount) return alert("Insufficient Balance");

await addDoc(collection(db,"withdraws"),{

uid:currentUser.uid,
name:currentUser.displayName,
amount:Number(amount),
number:number,
status:"pending",
createdAt:serverTimestamp()

});

alert("Withdraw Request Submitted");

}

window.submitDeposit=submitDeposit;
window.submitWithdraw=submitWithdraw;async function approveDeposit(requestId,uid,amount){

await updateDoc(doc(db,"deposits",requestId),{
status:"approved",
approvedAt:serverTimestamp()
});

const userRef=doc(db,"users",uid);
const userSnap=await getDoc(userRef);

if(userSnap.exists()){

const data=userSnap.data();

await updateDoc(userRef,{
wallet:(data.wallet||0)+Number(amount)
});

}

}

async function rejectDeposit(requestId){

await updateDoc(doc(db,"deposits",requestId),{
status:"rejected",
approvedAt:serverTimestamp()
});

}

async function approveWithdraw(requestId,uid,amount){

const userRef=doc(db,"users",uid);
const userSnap=await getDoc(userRef);

if(userSnap.exists()){

const data=userSnap.data();

if((data.wallet||0)>=amount){

await updateDoc(userRef,{
wallet:(data.wallet||0)-Number(amount)
});

}

}

await updateDoc(doc(db,"withdraws",requestId),{
status:"approved",
approvedAt:serverTimestamp()
});

}

async function rejectWithdraw(requestId){

await updateDoc(doc(db,"withdraws",requestId),{
status:"rejected",
approvedAt:serverTimestamp()
});

}

window.approveDeposit=approveDeposit;
window.rejectDeposit=rejectDeposit;
window.approveWithdraw=approveWithdraw;
window.rejectWithdraw=rejectWithdraw;
async function createMatch(data){

await setDoc(doc(db,"matches",Date.now().toString()),{
title:data.title,
image:data.image,
map:data.map,
mode:data.mode,
entryFee:Number(data.entryFee),
perKill:Number(data.perKill),
roomId:"",
roomPassword:"",
slot:Number(data.slot),
prize1:Number(data.prize1),
prize2:Number(data.prize2),
prize3:Number(data.prize3),
prize4:Number(data.prize4),
prize5:Number(data.prize5),
status:"upcoming",
createdAt:serverTimestamp()
});

}

async function updateMatch(matchId,data){

await updateDoc(doc(db,"matches",matchId),data);

}

async function deleteMatch(matchId){

await deleteDoc(doc(db,"matches",matchId));

}

async function loadMatches(callback){

onSnapshot(collection(db,"matches"),(snap)=>{

const list=[];

snap.forEach(docItem=>{

list.push({
id:docItem.id,
...docItem.data()
});

});

callback(list);

});

}

window.createMatch=createMatch;
window.updateMatch=updateMatch;
window.deleteMatch=deleteMatch;
window.loadMatches=loadMatches;
async function joinMatch(matchId,gameName,gameUid){

if(!currentUser) return alert("Login First");

const matchRef=doc(db,"matches",matchId);
const userRef=doc(db,"users",currentUser.uid);

const matchSnap=await getDoc(matchRef);
const userSnap=await getDoc(userRef);

if(!matchSnap.exists()) return alert("Match Not Found");
if(!userSnap.exists()) return alert("User Not Found");

const match=matchSnap.data();
const user=userSnap.data();

if((user.wallet||0)<match.entryFee){
return alert("Insufficient Balance");
}

await updateDoc(userRef,{
wallet:(user.wallet||0)-match.entryFee
});

await setDoc(
doc(db,"joinedPlayers",matchId+"_"+currentUser.uid),
{
matchId:matchId,
uid:currentUser.uid,
playerName:currentUser.displayName,
gameName:gameName,
gameUid:gameUid,
entryFee:match.entryFee,
status:"joined",
joinedAt:serverTimestamp()
}
);

currentWallet=(user.wallet||0)-match.entryFee;

if(typeof updateWallet==="function"){
updateWallet(currentWallet);
}

alert("Match Joined Successfully");

}

window.joinMatch=joinMatch;

async function joinMatch(matchId,gameName,gameUid){

if(!currentUser) return alert("Login First");

const matchRef=doc(db,"matches",matchId);
const userRef=doc(db,"users",currentUser.uid);

const matchSnap=await getDoc(matchRef);
const userSnap=await getDoc(userRef);

if(!matchSnap.exists()) return alert("Match Not Found");
if(!userSnap.exists()) return alert("User Not Found");

const match=matchSnap.data();
const user=userSnap.data();

if((user.wallet||0)<match.entryFee){
return alert("Insufficient Balance");
}

await updateDoc(userRef,{
wallet:(user.wallet||0)-match.entryFee
});

await setDoc(
doc(db,"joinedPlayers",matchId+"_"+currentUser.uid),
{
matchId:matchId,
uid:currentUser.uid,
playerName:currentUser.displayName,
gameName:gameName,
gameUid:gameUid,
entryFee:match.entryFee,
status:"joined",
joinedAt:serverTimestamp()
}
);

currentWallet=(user.wallet||0)-match.entryFee;

if(typeof updateWallet==="function"){
updateWallet(currentWallet);
}

alert("Match Joined Successfully");

}

window.joinMatch=joinMatch;

পরের টা

async function saveNotice(text){

await setDoc(doc(db,"settings","notice"),{
text:text,
updatedAt:serverTimestamp()
});

}

async function saveRules(text){

await setDoc(doc(db,"settings","rules"),{
text:text,
updatedAt:serverTimestamp()
});

}

async function loadSettings(){

onSnapshot(doc(db,"settings","notice"),(snap)=>{

if(snap.exists()&&document.getElementById("noticeText")){
document.getElementById("noticeText").innerText=snap.data().text;
}

});

onSnapshot(doc(db,"settings","rules"),(snap)=>{

if(snap.exists()&&document.getElementById("rulesText")){
document.getElementById("rulesText").innerText=snap.data().text;
}

});

}

async function uploadMatchImage(file){

const fileRef=ref(storage,"match_images/"+Date.now()+"_"+file.name);

await uploadBytes(fileRef,file);

return await getDownloadURL(fileRef);

}

window.saveNotice=saveNotice;
window.saveRules=saveRules;
window.loadSettings=loadSettings;
window.uploadMatchImage=uploadMatchImage;

loadSettings();
async function savePaymentSettings(data){

await setDoc(doc(db,"settings","payment"),{

mode:data.mode,
bkashNumber:data.bkashNumber,
nagadNumber:data.nagadNumber,
rocketNumber:data.rocketNumber,

merchantEnabled:data.merchantEnabled,

bkashAppKey:data.bkashAppKey,
bkashAppSecret:data.bkashAppSecret,
bkashUsername:data.bkashUsername,
bkashPassword:data.bkashPassword,

updatedAt:serverTimestamp()

});

}

async function loadPaymentSettings(callback){

onSnapshot(doc(db,"settings","payment"),(snap)=>{

if(snap.exists()){

callback(snap.data());

}

});

}

window.savePaymentSettings=savePaymentSettings;
window.loadPaymentSettings=loadPaymentSettings;
async function saveAdminSettings(data){

await setDoc(doc(db,"settings","admin"),{

adminEmail:"shorif2739@gmail.com",
adminName:"MD SHORIFUL ISLAM",

adminPassword:data.adminPassword,

fingerprintEnabled:data.fingerprintEnabled,

updatedAt:serverTimestamp()

});

}

async function loadAdminSettings(callback){

onSnapshot(doc(db,"settings","admin"),(snap)=>{

if(snap.exists()){

callback(snap.data());

}

});

}

async function verifyAdmin(email,password){

const snap=await getDoc(doc(db,"settings","admin"));

if(!snap.exists()) return false;

const data=snap.data();

if(email!==data.adminEmail) return false;

if(password!==data.adminPassword) return false;

return true;

}

window.saveAdminSettings=saveAdminSettings;
window.loadAdminSettings=loadAdminSettings;
window.verifyAdmin=verifyAdmin;
async function loadMyMatches(callback){

if(!currentUser) return;

const q=query(
collection(db,"joinedPlayers"),
where("uid","==",currentUser.uid)
);

onSnapshot(q,(snap)=>{

const matches=[];

snap.forEach(item=>{

matches.push({
id:item.id,
...item.data()
});

});

callback(matches);

});

}

async function loadDepositHistory(callback){

if(!currentUser) return;

const q=query(
collection(db,"deposits"),
where("uid","==",currentUser.uid)
);

onSnapshot(q,(snap)=>{

const history=[];

snap.forEach(item=>{

history.push({
id:item.id,
...item.data()
});

});

callback(history);

});

}

async function loadWithdrawHistory(callback){

if(!currentUser) return;

const q=query(
collection(db,"withdraws"),
where("uid","==",currentUser.uid)
);

onSnapshot(q,(snap)=>{

const history=[];

snap.forEach(item=>{

history.push({
id:item.id,
...item.data()
});

});

callback(history);

});

}

window.loadMyMatches=loadMyMatches;
window.loadDepositHistory=loadDepositHistory;
window.loadWithdrawHistory=loadWithdrawHistory;
async function loadPendingDeposits(callback){

const q=query(
collection(db,"deposits"),
where("status","==","pending")
);

onSnapshot(q,(snap)=>{

const list=[];

snap.forEach(item=>{

list.push({
id:item.id,
...item.data()
});

});

callback(list);

});

}

async function loadPendingWithdraws(callback){

const q=query(
collection(db,"withdraws"),
where("status","==","pending")
);

onSnapshot(q,(snap)=>{

const list=[];

snap.forEach(item=>{

list.push({
id:item.id,
...item.data()
});

});

callback(list);

});

}

window.loadPendingDeposits=loadPendingDeposits;
window.loadPendingWithdraws=loadPendingWithdraws;
async function saveSupportSettings(data){

await setDoc(doc(db,"settings","support"),{

whatsapp:data.whatsapp,
telegram:data.telegram,
facebook:data.facebook,
email:data.email,

updatedAt:serverTimestamp()

});

}

async function loadSupportSettings(callback){

onSnapshot(doc(db,"settings","support"),(snap)=>{

if(snap.exists()){

callback(snap.data());

}

});

}

window.saveSupportSettings=saveSupportSettings;
window.loadSupportSettings=loadSupportSettings;

window.addEventListener("load",()=>{

loadSettings();

});
window.firebaseReady=true;

console.log("FF TOURNAMENT BD Firebase Loaded");

export{
auth,
db,
storage,
provider,
loginWithGoogle,
logout,
submitDeposit,
submitWithdraw,
approveDeposit,
rejectDeposit,
approveWithdraw,
rejectWithdraw,
createMatch,
updateMatch,
deleteMatch,
joinMatch,
loadMatches,
loadMyMatches,
loadDepositHistory,
loadWithdrawHistory,
loadPendingDeposits,
loadPendingWithdraws,
saveNotice,
saveRules,
loadSettings,
uploadMatchImage,
savePaymentSettings,
loadPaymentSettings,
saveAdminSettings,
loadAdminSettings,
verifyAdmin,
saveSupportSettings,
loadSupportSettings
};