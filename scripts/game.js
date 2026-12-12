const canvas = document.getElementById('gameCanvas');   
const ctx = canvas.getContext('2d');                    
const keypad = document.getElementById('keypad');       

const audioContext = location.protocol === 'file:' ? null : new AudioContext();
const noteSounds = new Map();

function getNoteSound(key) {
    if (!noteSounds.has(key)) {
        const audio = new Audio(`notes/${key}.mp3`);
        audio.preload = 'auto';
        if (audioContext) {
            audioContext.createMediaElementSource(audio).connect(audioContext.destination);
        }
        noteSounds.set(key, audio);
    }

    return noteSounds.get(key);
}

function playNote(key) {
    const audio = getNoteSound(key);
    audio.currentTime = 0;
    audio.play().catch(() => {});
}

const bpm = 160;                                         
const sixteenthSeconds = 60 / bpm / 4;                  
const stepsPerBar = 16;                                 
const visibleSteps = stepsPerBar * 2;                   
const stepHeight = canvas.height / visibleSteps;  

const keyMap = {
  'Q': 60,
  '2': 61,
  'W': 62,
  '3': 63,
  'E': 64,
  'R': 65,
  '5': 66,
  'T': 67,
  '6': 68,
  'Y': 69,
  '7': 70,
  'U': 71,
  'I': 72
}


let notes = [];

const canvasLeft = canvas.getBoundingClientRect().left;

for (const chord of data) {
    for (const chordNote of chord.keys) {
        const pianoKey = keypad.querySelector(`[data-key="${chordNote.key}"]`);
        if (!pianoKey) {
            throw new Error(`No keyboard key found for note "${chordNote.key}".`);
        }

        const keyBounds = pianoKey.getBoundingClientRect();
        getNoteSound(chordNote.key);

        notes.push({
            key: chordNote.key,
            duration: chordNote.duration,
            hand: chordNote.hand,
            step: chord.onBeat,
            hitStep: chord.onBeat + visibleSteps,
            played: false,
            x: keyBounds.left - canvasLeft,
            width: keyBounds.width,
            isBlack: pianoKey.classList.contains('blackKey')
        });
    }
}

let startTime = null;

function drawNotes(elapsedSteps) {          
    ctx.clearRect(0, 0, canvas.width, canvas.height);                            
    
    for (const note of notes) {                                     
        const bottom = (elapsedSteps - note.step) * stepHeight;     
        const height = note.duration * stepHeight;                 
        const y = bottom - height;                                  
        if (bottom < 0 || y > canvas.height) {                      
            continue;                                               
        }

        ctx.fillStyle = note.hand === 'left'
            ? (note.isBlack ? '#1d4ed8' : '#3b82f6')
            : (note.isBlack ? '#c2410c' : '#f97316');
        ctx.beginPath(); 
        ctx.roundRect(note.x, y, note.width, height, 5); 
        ctx.fill(); 
        ctx.strokeStyle = '#172b4d'; 
        ctx.lineWidth = 1; 
        ctx.stroke(); 

        ctx.fillStyle = '#172b4d'; 
        ctx.font = '12px sans-serif'; 
        ctx.textAlign = 'center'; 
        ctx.textBaseline = 'bottom'; 
        ctx.fillText(note.key, note.x + note.width / 2, bottom - 4); 
    }
}

function playDueNotes(elapsedSteps) {
    for (const note of notes) {
        if (!note.played && elapsedSteps >= note.hitStep) {
            note.played = true;
            playNote(note.key);
        }
    }
}

function render(now) {
    const elapsedSeconds = (now - startTime) / 1000;
    const elapsedSteps = elapsedSeconds / sixteenthSeconds;

    playDueNotes(elapsedSteps);
    drawNotes(elapsedSteps);

    requestAnimationFrame(render);
}

function drawStartMessage() {
    ctx.fillStyle = '#172b4d';
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Click or press any key to start', canvas.width / 2, canvas.height / 2);
}

function startGame() {
    if (startTime !== null) {
        return;
    }

    if (audioContext) {
        audioContext.resume();
    }
    startTime = performance.now();
    requestAnimationFrame(render);
}

window.addEventListener('pointerdown', startGame, { once: true });
window.addEventListener('keydown', startGame, { once: true });

drawStartMessage();

document.addEventListener('keydown', function(e){
    const pressedKey = e.key.toUpperCase();
    const midiCode = keyMap[pressedKey];
    if (midiCode === undefined) {
        return;
    }

    const keyElement = keypad.querySelector(`[data-midi-code="${midiCode}"]`);
    keyElement?.classList.add('active');
});

document.addEventListener('keyup', function(e){
    const midiCode = keyMap[e.key.toUpperCase()];
    if (midiCode === undefined) {
        return;
    }

    const keyElement = keypad.querySelector(`[data-midi-code="${midiCode}"]`);
    keyElement?.classList.remove('active');
});