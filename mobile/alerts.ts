import * as N from 'expo-notifications'
import {Alert, Platform} from 'react-native'
N.setNotificationHandler({handleNotification:async()=>({
  shouldShowBanner:true, shouldShowList:true, shouldPlaySound:true, shouldSetBadge:false
})})
export type Store = Record<string,string>
const channelId='breaks'
async function allowed(request=false){
  if(Platform.OS==='android') await N.setNotificationChannelAsync(channelId,{
    name:'Break reminders',importance:N.AndroidImportance.HIGH
  })
  if((await N.getPermissionsAsync()).granted) return true
  if(request && (await N.requestPermissionsAsync()).granted) return true
  if(request) Alert.alert('Alerts are off','Allow notifications in your device settings to get reminders.')
  return false
}
export async function test(){
  if(await allowed(true)) await N.scheduleNotificationAsync({
    content:{title:'Break Tracker',body:'Test alert received.',sound:'default'},trigger:null
  })
}
type Vehicle={number:string,active?:{label:string,end:number}}
export async function sync(page:number,state:Store,request=false){
  const shift=JSON.parse(state.breakTracker_state||'{}')
  const vehicles:Vehicle[]=JSON.parse(state['kitt-break-tracker-v1']||'[]')
  const timers=page===0?[{id:'shift',title:shift.active_break_name,end:Date.parse(shift.target_end_time)}]:
    vehicles.map(v=>({id:v.number,title:'Kitt_'+v.number+' · '+v.active?.label,end:v.active?.end||0}))
  const prefix='break-'+page+'-'
  const enabled=page===0?shift.notifications_enabled:state.alerts==='true'
  const wanted=new Map<string,{date:number,title:string,body:string}>()
  if((enabled||request) && await allowed(request)){
    for(const {id,title,end} of timers){
      for(const offset of [180000,0]){
        const date=end-offset
        if(date>Date.now())wanted.set(prefix+id+'-'+end+'-'+offset,{
          date,title,body:offset?'3 minutes remaining.':'Break finished. Time to return.'
        })
      }
    }
  }
  for(const {identifier} of await N.getAllScheduledNotificationsAsync()){
    if(identifier.startsWith(prefix) && !wanted.delete(identifier))
      await N.cancelScheduledNotificationAsync(identifier)
  }
  for(const [identifier,{title,body,date}] of wanted){
    await N.scheduleNotificationAsync({identifier,content:{title,body,sound:'default'},
      trigger:{type:N.SchedulableTriggerInputTypes.DATE,date:new Date(date),channelId}})
  }
}
