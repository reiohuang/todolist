import http from 'http';
import { v4 as uuidv4 } from "uuid";
import errorHandle from './errorHandle.js';

const todos = [];

const requestListener = (req, res) => {
    const headers = {
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, Content-Length, X-Requested-With',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'PATCH, POST, GET,OPTIONS,DELETE',
        'Content-Type': 'application/json'
    }
    
    // 處理 CORS 的 OPTIONS 預檢請求
    if (req.method === "OPTIONS") {
        res.writeHead(200, headers);
        res.end();
        return; // 結束執行，不繼續往下走
    }
    
    let body = "";
    req.on('data', chunk =>{
        body+=chunk;
    })

    // 判斷路由與方法 (注意 GET 必須全大寫)
    if(req.url=="/todos" && req.method == "GET"){
        res.writeHead(200, headers);
        res.write(JSON.stringify({
            "status": "success",
            "data": todos,
        }));
        res.end();
    }else if(req.url=="/todos" && req.method == "POST"){
        req.on('end', ()=>{
            try{
                const title = JSON.parse(body).title;
                if(title !== undefined){
                    const todo = {
                    "title": title,
                    "id": uuidv4()
                    };
                    todos.push(todo);
                    res.writeHead(200, headers);
                    res.write(JSON.stringify({
                        "status": "success",
                        "data": todos,
                    }));
                    res.end();
                }else{
                    errorHandle(res)
                }
                
            }catch(error){
                errorHandle(res)
            }
            
        })
        
    
    }else if(req.url=="/todos" && req.method == "DELETE"){
        todos.length = 0;
        res.writeHead(200, headers);
        res.write(JSON.stringify({
            "status": "success",
            "data": todos,
        }));
        res.end();
    }else if(req.url.startsWith("/todos/") && req.method == "DELETE"){
        const id = req.url.split('/').pop();
        const index = todos.findIndex(element => element.id == id);
        if(index !== -1){
            todos.splice(index, 1);
            res.writeHead(200, headers);
            res.write(JSON.stringify({
                "status": "success",
                "data": todos,
            }));
            res.end();
        }else{
            errorHandle(res);
        }
        
        
    }else if(req.url.startsWith("/todos/") && req.method == "PATCH"){
        req.on('end', ()=>{
            try{
                const todo = JSON.parse(body).title;
                const id = req.url.split('/').pop();
                const index = todos.findIndex(element => element.id == id);
                if(todo !== undefined && index !== -1){
                    todos[index].title = todo;
                    res.writeHead(200, headers);
                    res.write(JSON.stringify({
                        "status": "success",
                        "data": todos,
                    }));
                    res.end();
                }else{
                    errorHandle(res);
                }
            }catch{
                errorHandle(res);
            }
        })
    }else{
        // 找不到路由的處理
        res.writeHead(404, headers);
        res.write(JSON.stringify({
            "status": false, // 建議改用布林值
            "message": "無此網站路由"
        }));
        res.end();
    }
}

const server = http.createServer(requestListener);
server.listen(process.env.PORT || 3005);