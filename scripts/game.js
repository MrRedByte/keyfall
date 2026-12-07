const canvas = document.getElementById('gameCanvas');   
const ctx = canvas.getContext('2d');                    
const keypad = document.getElementById('keypad');       

const bpm = 160;                                         
const sixteenthSeconds = 60 / bpm / 4;                  
const stepsPerBar = 16;                                 
const visibleSteps = stepsPerBar * 2;                   
const stepHeight = canvas.height / visibleSteps;        

let notes = [];

const canvasLeft = canvas.getBoundingClientRect().left;

for (const chord of data) {
    for (const chordNote of chord.keys) {
        const pianoKey = keypad.querySelector(`[data-key="${chordNote.key}"]`);
        if (!pianoKey) {
            throw new Error(`No keyboard key found for note "${chordNote.key}".`);
        }

        const keyBounds = pianoKey.getBoundingClientRect();
        notes.push({
            key: chordNote.key,
            duration: chordNote.duration,
            hand: chordNote.hand,
            step: chord.onBeat,
            x: keyBounds.left - canvasLeft,
            width: keyBounds.width,
            isBlack: pianoKey.classList.contains('blackKey')
        });
    }
}

const startTime = performance.now();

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

function render(now) {
    const elapsedSeconds = (now - startTime) / 1000;
    const elapsedSteps = elapsedSeconds / sixteenthSeconds;

    drawNotes(elapsedSteps);

    requestAnimationFrame(render);
}

requestAnimationFrame(render);
