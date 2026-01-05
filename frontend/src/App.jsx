import { useRef } from 'react'
import './App.css'
import VideoJS from "./VideoPlayer"
function App() {
  const playerRef = useRef(null)
  const videoLink = 'http://localhost:8000/uploads/2b101dd4-b6f4-4c3e-b57e-48a7da6d1484/index.m3u8'
  const videoPlayerOptions = {
    controls : true ,
    responsive : true , 
    fluid : true ,
    sources : [
      {
        src : videoLink ,
        type : "application/x-mpegURL"
      }
    ]
  }

  const handlePlayerReady = (player)=>{
    playerRef.current = player 
    player.on("waiting" , ()=>{
      VideoJS.log("player is waiting")
    }) ;

    player.on("dispose" ,()=>{
      VideoJS.log("player is disposed")
    })

  }
  return (
    <>
      <div>
        <h1>video player</h1>
        <VideoJS 
          options={videoPlayerOptions}
          onReady={handlePlayerReady}
        />
      </div>
    </>
  )
}

export default App
