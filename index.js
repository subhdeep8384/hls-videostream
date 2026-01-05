import express from "express"
import cors from "cors"
import multer from "multer"
import path from "path"
import fs from "fs"
import { v4 as uuuidv4} from "uuid"
import { exec } from "child_process"
import { error } from "console"
import { stderr, stdout } from "process"

const app = express() 
const port = 8000 
app.use(cors({
    origin : ["http://localhost:3000" , "http://localhost:5173"] ,
}))

app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use("/uploads" , express.static("uploads"))


const storage = multer.diskStorage({
    destination :(req , file , cb )=>{
        cb(null , "./uploads")
    } ,
    filename : (req , file , cb )=>{
        const uniqueSuffix = Date.now()+'-'+ uuuidv4()+ path.extname(file.originalname) 
        cb(null , file.fieldname+'-'+uniqueSuffix)
    }
})
const upload = multer({storage : storage})


app.get('/' , (req , res )=>{
    res.json({
        message : "server is running"
    })
})

app.post("/upload" , upload.single('file') , (req , res )=>{
    const lessonId = uuuidv4() 
    const videoPath = req.file.path 
    const outputPath = `./uploads/${lessonId}`
    const hlsPath = `${outputPath}/index.m3u8`
    console.log(hlsPath)

    if(!fs.existsSync(outputPath)){
        fs.mkdirSync(outputPath , {recursive:true})
    }

    const ffmpegCammand = `ffmpeg -i ${videoPath} -c:v libx264 -preset ultrafast -c:a aac -strict experimental -b:a 128k -hls_time 10 -hls_list_size 0 -hls_flags delete_segments -hls_segment_filename ${outputPath}/seg%03d.ts ${hlsPath}`


    exec(ffmpegCammand , (error , stdout , stderr)=>{
        if(error || stderr){
            console.log("error is :",error , stderr)
        }
        else{
            console.log("success is :",stdout)
        }

        const videoURL = `http://localhost:8000/uploads/${lessonId}/index.m3u8`
        res.json({
            message : "vidoe converted successfully" ,
            videoURL ,
            lessonId ,
        })
    })
})

app.listen(port , () =>{
    console.log(`server is running on port ${port}`)
})