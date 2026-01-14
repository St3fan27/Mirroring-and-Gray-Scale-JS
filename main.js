"use strict";

/*Preia asincron datele JSON de la API-ul DOG.*/
async function fetchDogData() {
    try {
        const response = await fetch("https://dog.ceo/api/breeds/image/random");
        
        if (!response.ok) {
            throw new Error(`HTTP Error! Status: ${response.status}`);
        }

        const jsonData = await response.json();

        const displayElement = document.getElementById("json-container");
        if (displayElement) {
            displayElement.innerText = JSON.stringify(jsonData, null, 2);
        }

        return jsonData.message;
    } catch (error) {
        console.error("Eroare API:", error);
        return null;
    }
}

/*Algoritm Mirroring*/
function applyMirrorEffect(ctx, width, height) {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width / 2; x++) {
            const leftIndex = (y * width + x) * 4;
            const rightIndex = (y * width + (width - 1 - x)) * 4;

            for (let i = 0; i < 4; i++) { 
                const temp = data[leftIndex + i];
                data[leftIndex + i] = data[rightIndex + i];
                data[rightIndex + i] = temp;
            }
        }
    }
    ctx.putImageData(imgData, 0, 0);
}

/*Algoritm Gray-Scale Average pe slice-uri.*/
async function processImageInSlices(ctx, width, height) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const totalPixels = data.length;
    const quarterSize = Math.floor(totalPixels / 4);

    const processSlice = (start, end) => {
        for (let i = start; i < end; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const gray = (r + g + b) / 3; 

            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
        }
        ctx.putImageData(imageData, 0, 0); 
    };

    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    await wait(1000);
    processSlice(0, quarterSize);
    updateLog("Felia 1 executată (25%)");

    await wait(1000);
    processSlice(quarterSize, quarterSize * 2);
    updateLog("Felia 2 executată (50%)");

    await wait(1000);
    processSlice(quarterSize * 2, quarterSize * 3);
    updateLog("Felia 3 executată (75%)");

    await wait(1000);
    processSlice(quarterSize * 3, totalPixels);
    updateLog("Felia 4 executată (100% - Final)");
}

function updateLog(message) {
    const logDiv = document.getElementById("time-log");
    if (logDiv) {
        const p = document.createElement("p");
        p.innerText = message;
        logDiv.appendChild(p);
    }
}

/*Butonul 1: Genereaza Imaginea*/
async function onGenerateImage() {
    const canvas = document.getElementById("myCanvas");
    const ctx = canvas.getContext("2d");
    const logDiv = document.getElementById("time-log");
    const btnProcess = document.getElementById("btn-process");

    logDiv.innerHTML = "<h4>Jurnal Generare:</h4>";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    btnProcess.disabled = true; 

    const t0 = performance.now();
    const imageUrl = await fetchDogData();
    const t1 = performance.now();
    updateLog(`Fetch JSON: ${(t1 - t0).toFixed(2)} ms`);

    if (!imageUrl) return;

    const img = new Image();
    img.crossOrigin = "Anonymous"; 
    img.src = imageUrl;

    img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        updateLog(`Imagine încărcată și afișată.`);
        
        btnProcess.disabled = false;
    };
}

/*Butonul 2: Formateaza Imaginea*/
async function onFormatImage() {
    const canvas = document.getElementById("myCanvas");
    const ctx = canvas.getContext("2d");
    const logDiv = document.getElementById("time-log");
    const btnProcess = document.getElementById("btn-process");

    btnProcess.disabled = true;
    logDiv.innerHTML += "<hr><h4>Jurnal Procesare:</h4>";

    const tMirrorStart = performance.now();
    applyMirrorEffect(ctx, canvas.width, canvas.height);
    const tMirrorEnd = performance.now();
    updateLog(`Mirroring aplicat: ${(tMirrorEnd - tMirrorStart).toFixed(2)} ms`);
    
    const tProcStart = performance.now();
    await processImageInSlices(ctx, canvas.width, canvas.height);
    const tProcEnd = performance.now();
    
    updateLog(`Gray-Scale (Total cu pauze): ${(tProcEnd - tProcStart).toFixed(2)} ms`);
    
    btnProcess.disabled = false;
}