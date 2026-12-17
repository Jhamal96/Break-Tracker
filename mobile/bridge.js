;(() => {
  const state = /*INITIAL_STATE*/{}
  const send = message => { if(window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(message)); else window.addEventListener('load',()=>window.ReactNativeWebView?.postMessage(JSON.stringify(message)),{once:true}) }
  window.trackerStore = {
    getItem(key){ return state[key] ?? null },
    setItem(key,value){
      state[key]=String(value)
      if(window.ReactNativeWebView || window.parent===window) send({type:'save',state})
      else localStorage.setItem('expo-preview',JSON.stringify(state))
    }
  }
  if(!window.ReactNativeWebView && window.parent!==window){
    try{Object.assign(state,JSON.parse(localStorage.getItem('expo-preview')))}catch{}
    return
  }
  window.addEventListener("DOMContentLoaded",()=>{
    const button=document.getElementById("notify")
    if(!button)return
    const label=()=>button.textContent=state.alerts==="true"?"Turn off reminders":"Enable reminders"
    label()
    button.onclick=()=>{window.AndroidBreakTracker.setNotificationsEnabled(state.alerts!=="true");label()}
  })
  window.AndroidBreakTracker = {
    startBreak(){}, stopBreak(){},
    setNotificationsEnabled(enabled){
      window.trackerStore.setItem('alerts',enabled)
      if(enabled) send({type:'permission'})
    },
    sendNotification(title,body){
      if(title.toLowerCase().includes('test'))send({type:'test',title,body})
    }
  }
})()
