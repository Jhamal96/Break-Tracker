import {useEffect,useRef,useState} from 'react'
import {ActivityIndicator,Alert,Platform,Text,useColorScheme} from 'react-native'
import {SafeAreaView} from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {WebView} from 'react-native-webview'
import pages from './generated'
import {sync,test,type Store} from './alerts'

export default function Tracker({page}:{page:number}){
  const key='break-preview-v1-'+page
  const [source,setSource]=useState<{html:string}>()
  const [failed,setFailed]=useState(false)
  const queue=useRef(Promise.resolve())
  const latest=useRef<Store>({})
  const dark=useColorScheme()==='dark'
  function enqueue(job:()=>Promise<void>){
    queue.current=queue.current.then(job).catch(()=>{
      Alert.alert('Reminder unavailable','Check notification permissions and try again.')
    })
  }
  useEffect(()=>{
    let live=true
    AsyncStorage.getItem(key).then(raw=>{
      if(!live)return
      const data=JSON.parse(raw||'{}')
      latest.current=data
      const html=pages[page].replace('/*INITIAL_STATE*/{}',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
      setSource({html})
      enqueue(()=>sync(page,data))
    }).catch(()=>setFailed(true))
    return ()=>{live=false}
  },[key,page])
  return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:dark?'#101827':'#f7f8fc'}}>
    {failed?<Text style={{color:dark?'white':'black'}}>Cannot load saved breaks. Reopen the app to retry.</Text>:
    !source?<ActivityIndicator/>:<WebView source={source} originWhitelist={['*']}
      contentInsetAdjustmentBehavior="never"
      style={{marginBottom:Platform.OS==='ios'?88:0}}
      allowFileAccess={false} javaScriptCanOpenWindowsAutomatically={false}
      onShouldStartLoadWithRequest={({url})=>url==='about:blank'||url.startsWith('data:text/html')}
      onMessage={({nativeEvent})=>{
        const msg=JSON.parse(nativeEvent.data)
        if(msg.type==='save'){
          latest.current=msg.state
          AsyncStorage.setItem(key,JSON.stringify(msg.state)).catch(()=>Alert.alert('Could not save breaks','Check device storage.'))
          enqueue(()=>sync(page,msg.state))
        }else if(msg.type==='permission')enqueue(()=>sync(page,latest.current,true))
        else if(msg.type==='test')enqueue(test)
      }}/>}
  </SafeAreaView>
}
