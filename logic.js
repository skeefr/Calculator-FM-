//Theme Toggle
const body= document.body
const toggleContainer=document.querySelector('.toggle-section')
const ToggleCircle=document.querySelector('.circle')
const ThemeNumbers=document.querySelectorAll('.numbers span')


const themes = ['theme-1', 'theme-2', 'theme-3'];
let manualTheme=false;


function moveToggleCircle(themeIdx){
    const percent=themeIdx === 0 ? '0%' : themeIdx=== 1 ? '150%' :'290%';

    ToggleCircle.style.transform=`translateX(${percent})`
}


function applyTheme(themeIdx, save=false){
    body.className = themes[themeIdx];
    moveToggleCircle(themeIdx)

    if(save){
        localStorage.setItem('theme', themes[themeIdx]);
        manualTheme=true;
    }
}


function getThemeIdx(themeName){
    return themes.indexOf(themeName);
}


function initTheme(){
    const savedTheme=localStorage.getItem('theme');

    if(savedTheme && themes.includes(savedTheme)){
        applyTheme(getThemeIdx(savedTheme));
        manualTheme=true;
    }
    else{
        const prefersDarks = window.matchMedia('(prefers-color-scheme:dark)').matches;
        applyTheme(prefersDarks ? 2 : 1);
        manualTheme=false;
    }
}


window.matchMedia('(prefers-color-scheme : dark)').addEventListener('change', e=>{
    if(!manualTheme){applyTheme(e.matches ? 2 : 1);}
});


function HandleThemeClick(e){
    let idx=null;

    if(e.target.tagName==='SPAN'){
        idx = parseInt(e.target.textContent, 10) - 1;
    }

    else if(e.target.classList.contains("toggle-container") || e.target.classList.contains("circle")){
    const rect = toggleContainer.getBoundingClientRect();
    const x = e.clientX - rect.left;
    idx = Math.round((x/rect.width) * 2);
    }
    
    if(idx!=null && idx>=0 && idx<=2){applyTheme(idx, true);}
}


toggleContainer.addEventListener('click', HandleThemeClick);
ThemeNumbers.forEach(span => span.addEventListener('click', HandleThemeClick));

initTheme();

//Calculator Logic
const input = document.querySelector('.calculator-board input');
const btnSection = document.querySelector('.calculator-buttons');
const buttons = btnSection.querySelectorAll('.btn');

let currentInput="";
let evaluated = false;

function formatNumber(str){
    if(isNaN(str)||str===""){return str}
    const [int, dec]=str.split('.')
    return dec!==undefined 
    ? Number(int).toLocaleString()+'.'+dec
    : Number(int).toLocaleString();
}

function displayValue(val){
    if (/^[-+]?\d+(\.\d+)?$/.test(val)){
        return formatNumber(val);
    }
    return val;
}

function updateInput(val){
    input.value=displayValue(val);
}

function canAppend(char){
    if(evaluated&&/[0-9.]/.test(char)){
        currentInput = '';
        evaluated = false;
    }

    if(/[+\-x/*]/.test(char)){
        if(currentInput===""||/[+\-x/*.]$/.test(currentInput)){return false;}
    }

    if(char==='.'){
        const parts= currentInput.split(/[+\-x/*]/);

        if(parts[parts.length-1].includes('.')) {return false;}

        if(currentInput===""||/[+\-x/*]$/.test(currentInput)){currentInput+='0';}
    }

    if(char==='0'){
        const parts= currentInput.split(/[+\-x/*]/);

        if (parts[parts.length-1]==='0'){return false;}
    }

    return true;
}

function handleButtonClick(e){
    const btn=e.target;
    if(!btn.classList.contains('btn')){return;}
    const val=btn.textContent.trim();
    
    if(btn.classList.contains("Reset")){
        currentInput=""
        updateInput("")
        evaluated = false;
        return;
    }

    if(btn.classList.contains('Delete')){
        if(currentInput.length>0){
            currentInput = currentInput.slice(0, -1);
            updateInput(currentInput);
        }
        evaluated=false;
        return;
    }

    if(btn.classList.contains('Equel')){
        let expr=currentInput.replace(/x/g,'*');

        expr=expr.replace(/[+\-x/*.]$/,'');

        try{
            let result=eval(expr)

            if(result===undefined||isNaN(result)){throw new Error("invalid");}

            result= Math.round((result+Number.EPSILON)*1000000000)/1000000000;

            currentInput=result.toString()
            updateInput(currentInput)
            evaluated=true;
        } catch{
        updateInput("ERROR");
        currentInput='';
        evaluated=false;
        }
    return;
    }
    
    if(['+','-','/','x','*','.'].includes(val)){
        if(!canAppend(val)){return;}
        currentInput+=val==='*'?'x':val;
        updateInput(currentInput);
        evaluated=false;
        return;
    }

    if(/^\d$/.test(val)){
        if(!canAppend(val)){return}
        currentInput+=val;
        updateInput(currentInput);
        evaluated=false;
        return;
    }
  
}

btnSection.addEventListener('click',handleButtonClick);

document.addEventListener('keydown',e=>{
    if(document.activeElement===input){return}

    let key=e.key;
    if(!/^\d$/.test(key)){return;}

    const btn=Array.from(buttons).find(b=>b.textContent.trim()===key);
    if(btn){btn.click();}
})
updateInput('')