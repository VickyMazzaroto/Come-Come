const canvas = document.getElementById("come-come");
const contexto = canvas.getContext("2d");
const elementoPontuacao = document.getElementById("Pontuação");
const elementoRecorde = document.getElementById("Recorde");

const menuDiv = document.getElementById("menu");
const jogoDiv = document.getElementById("game");
const elementoCronometro = document.getElementById("timer");
const elementoTempoRestante = document.getElementById("timeRestante");

const botaoNormal = document.getElementById("normalBtn");
const botaoTempo = document.getElementById("timeBtn");
const botaoFase = document.getElementById("faseBtn");
const botaoImpossivel = document.getElementById("impossivelBtn");

const tamanhoBloco = 20;
let pontuacao = 0;
let recordes = {
    normal: parseInt(localStorage.getItem("RecordeNormal")) || 0,
    tempo: parseInt(localStorage.getItem("RecordeTempo")) || 0,
    fases: parseInt(localStorage.getItem("RecordeFases")) || 0,
    impossivel: parseInt(localStorage.getItem("RecordeImpossivel")) || 0
};

let jogoAcabou = false;
let pedras = [];
let cobra = [];
let comida = {};
let modoAtual = "normal";
let intervaloTempo = null;
let tempoRestante = 60;
let faseAtual = 1;
let intervaloImpossivel = null;
let inicioImpossivel = null;
let direcaoImpossivel = "up";

const coresFase = ["#000", "#1a1a2e", "#16213e", "#0f3460", "#53354a", "#2d4059", "#22223b", "#232931", "#393e46", "#222f3e"];

const imagemMaca = new Image();
imagemMaca.src = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f34e.png"; 
const imagemMacaDourada = new Image();
imagemMacaDourada.src = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f34b.png"; 

function atualizarRecordeExibido() {
    elementoRecorde.innerHTML = recordes[modoAtual] || 0;
}

atualizarRecordeExibido();

botaoNormal.addEventListener("click", () => iniciarJogo("normal"));
botaoTempo.addEventListener("click", () => iniciarJogo("tempo"));
botaoFase.addEventListener("click", () => iniciarJogo("fases"));
botaoImpossivel.addEventListener("click", () => iniciarJogo("impossivel"));

function iniciarJogo(modo) {
    modoAtual = modo;
    faseAtual = 1;
    menuDiv.style.display = "none";
    jogoDiv.style.display = "block";

    cobra = [{ x: 10 * tamanhoBloco, y: 10 * tamanhoBloco }];
    comida = gerarComida();
    pedras = [];
    pontuacao = 0;
    elementoPontuacao.innerHTML = pontuacao;
    jogoAcabou = false;
    direcaoImpossivel = "up";

    clearInterval(intervaloImpossivel);
    clearInterval(intervaloTempo);

    if (modoAtual === "impossivel") {
        gerarPedras();
        inicioImpossivel = Date.now();
        intervaloImpossivel = setInterval(() => {
            if (!jogoAcabou) moverImpossivel();
        }, 120);
        elementoCronometro.style.display = "block";
    } else if (modoAtual === "tempo") {
        elementoCronometro.style.display = "block";
        tempoRestante = 60;
        elementoTempoRestante.innerHTML = tempoRestante;
        intervaloTempo = setInterval(() => {
            if (!jogoAcabou) {
                tempoRestante--;
                elementoTempoRestante.innerHTML = tempoRestante;
                if (tempoRestante <= 0) finalizarJogo();
            }
        }, 1000);
    } else {
        elementoCronometro.style.display = "none";
    }

    if (modoAtual === "fases") gerarPedras();
    
    atualizarRecordeExibido();
    renderizar();
}

function gerarComida() {
    return {
        x: Math.floor(Math.random() * 19 + 1) * tamanhoBloco,
        y: Math.floor(Math.random() * 19 + 1) * tamanhoBloco,
        especial: Math.random() < 0.2
    };
}

function gerarPedras() {
    pedras = [];
    const qtdPedras = 5 + faseAtual - 1;
    while(pedras.length < qtdPedras) {
        let novaPedra = {
            x: Math.floor(Math.random() * 19 + 1) * tamanhoBloco,
            y: Math.floor(Math.random() * 19 + 1) * tamanhoBloco
        };
        if (!colisao(novaPedra, cobra) && !(novaPedra.x === comida.x && novaPedra.y === comida.y)) {
            pedras.push(novaPedra);
        }
    }
}

document.addEventListener("keydown", function(evento) {
    if (modoAtual === "impossivel" && !jogoAcabou) {
        // Lógica de inversão para o modo impossível
        if (evento.key === "ArrowLeft") {
            if (direcaoImpossivel === "up") direcaoImpossivel = "left";
            else if (direcaoImpossivel === "down") direcaoImpossivel = "right";
            else if (direcaoImpossivel === "left") direcaoImpossivel = "down";
            else if (direcaoImpossivel === "right") direcaoImpossivel = "up";
        } else if (evento.key === "ArrowRight") {
            if (direcaoImpossivel === "up") direcaoImpossivel = "right";
            else if (direcaoImpossivel === "down") direcaoImpossivel = "left";
            else if (direcaoImpossivel === "left") direcaoImpossivel = "up";
            else if (direcaoImpossivel === "right") direcaoImpossivel = "down";
        }
        evento.preventDefault();
        return;
    }
    moverCobra(evento);
});

function finalizarJogo(vitoria = false) {
    jogoAcabou = true;
    if (pontuacao > recordes[modoAtual]) {
        recordes[modoAtual] = pontuacao;
        localStorage.setItem("Recorde" + modoAtual.charAt(0).toUpperCase() + modoAtual.slice(1), pontuacao);
    }
    atualizarRecordeExibido();
    renderizar(vitoria);
}

function moverCobra(evento) {
    if (jogoAcabou) {
        if (evento.key.toLowerCase() === "r") iniciarJogo(modoAtual);
        if (evento.key.toLowerCase() === "m") {
            jogoDiv.style.display = "none";
            menuDiv.style.display = "flex";
        }
        return;
    }

    let cobraX = cobra[0].x;
    let cobraY = cobra[0].y;

    if (evento.key === "ArrowLeft") cobraX -= tamanhoBloco;
    else if (evento.key === "ArrowUp") cobraY -= tamanhoBloco;
    else if (evento.key === "ArrowRight") cobraX += tamanhoBloco;
    else if (evento.key === "ArrowDown") cobraY += tamanhoBloco;
    else return;

    processarMovimento(cobraX, cobraY);
}

function moverImpossivel() {
    let cobraX = cobra[0].x;
    let cobraY = cobra[0].y;
    if (direcaoImpossivel === "left") cobraX -= tamanhoBloco;
    else if (direcaoImpossivel === "up") cobraY -= tamanhoBloco;
    else if (direcaoImpossivel === "right") cobraX += tamanhoBloco;
    else if (direcaoImpossivel === "down") cobraY += tamanhoBloco;

    processarMovimento(cobraX, cobraY);
    elementoTempoRestante.innerHTML = ((Date.now() - inicioImpossivel) / 1000).toFixed(1);
}

function processarMovimento(nx, ny) {
    let novaCabeca = { x: nx, y: ny };

    if (nx < 0 || nx >= canvas.width || ny < 0 || ny >= canvas.height ||
        colisao(novaCabeca, cobra) || (modoAtual !== "normal" && colisao(novaCabeca, pedras))) {
        finalizarJogo();
        return;
    }

    if (nx === comida.x && ny === comida.y) {
        pontuacao += comida.especial ? 5 : 1;
        elementoPontuacao.innerHTML = pontuacao;
        if (modoAtual === "fases" && pontuacao % 5 === 0) {
            faseAtual++;
            gerarPedras();
        }
        comida = gerarComida();
    } else {
        cobra.pop();
    }
    
    cobra.unshift(novaCabeca);
    if (modoAtual === "normal" && cobra.length === 400) finalizarJogo(true);
    renderizar();
}

function renderizar(vitoria = false) {

    contexto.fillStyle = (modoAtual === "fases") ? coresFase[(faseAtual - 1) % coresFase.length] : "black";
    contexto.fillRect(0, 0, canvas.width, canvas.height);

    if (jogoAcabou) {
        contexto.fillStyle = "white";
        contexto.textAlign = "center";
        contexto.font = "30px Arial";
        let txt = vitoria ? "Você Venceu!" : "Game Over";
        contexto.fillText(txt, canvas.width/2, canvas.height/2);
        contexto.font = "18px Arial";
        contexto.fillText("Pressione R para Reiniciar", canvas.width/2, canvas.height/2 + 40);
        contexto.fillText("Pressione M para Menu", canvas.width/2, canvas.height/2 + 60);
        return;
    }

    contexto.fillStyle = "#95a5a6";
    pedras.forEach(p => {
        contexto.fillRect(p.x, p.y, tamanhoBloco, tamanhoBloco);
        contexto.strokeStyle = "#7f8c8d";
        contexto.strokeRect(p.x, p.y, tamanhoBloco, tamanhoBloco);
    });

    contexto.save();
    contexto.shadowBlur = 15;
    contexto.shadowColor = comida.especial ? "#f1c40f" : "#e74c3c";
    
    if (comida.especial) {
        contexto.drawImage(imagemMacaDourada, comida.x, comida.y, tamanhoBloco, tamanhoBloco);
    } else {
        contexto.drawImage(imagemMaca, comida.x, comida.y, tamanhoBloco, tamanhoBloco);
    }
    contexto.restore(); 

    cobra.forEach((parte, index) => {
        contexto.fillStyle = (index === 0) ? "#2ecc71" : "#27ae60"; 
        contexto.fillRect(parte.x, parte.y, tamanhoBloco, tamanhoBloco);
        contexto.strokeStyle = "rgba(0,0,0,0.2)";
        contexto.strokeRect(parte.x, parte.y, tamanhoBloco, tamanhoBloco);
    });
}

function colisao(cabeca, array) {
    return array.some(item => item.x === cabeca.x && item.y === cabeca.y);
}