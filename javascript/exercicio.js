/**
 * CYBERAWARE - CORE ENGINE (EXERCÍCIOS)
 * Desenvolvido para TCC de Engenharia - UNINTER
 */

// --- 1. ESTADO INICIAL E PERSISTÊNCIA ---
let vidas = parseInt(localStorage.getItem('simulador_vidas')) || 3;
let progresso = parseInt(localStorage.getItem('simulador_progresso')) || 1;
let xpNivelAtual = parseInt(localStorage.getItem('simulador_xp')) || 0; 
let nivel = parseInt(localStorage.getItem('simulador_nivel')) || 1;
let tempoRestante = parseInt(localStorage.getItem('simulador_tempo')) || 25 * 60;

// Configurações Técnicas
const totalExercicios = 3; // Ajustado para o seu progresso 1/3
const xpPorAcerto = 10;
const xpNecessarioPorNivel = 30;
const svgCircunferenciaTotal = 175.8; // r=28
let intervaloCronometro;

// --- 2. INICIALIZAÇÃO ---
document.addEventListener('DOMContentLoaded', () => {
    carregarIdentidadeUsuario();
    carregarExercicio(progresso);
    iniciarCronometro();
    atualizarInterface();
});

// --- 3. LÓGICA DE IDENTIDADE (HUD) ---
function carregarIdentidadeUsuario() {
    const usuarioSalvo = localStorage.getItem('usuarioLogado');
    if (usuarioSalvo) {
        const usuario = JSON.parse(usuarioSalvo);
        
        // Formata Nome (Ex: MARILYN SILVA -> Marilyn Silva)
        const palavras = usuario.nome.toLowerCase().split(' ');
        const nomeFormatado = palavras.map(p => p.charAt(0).toUpperCase() + p.slice(1)).slice(0, 2).join(' ');
        
        document.getElementById('hud-user-name').innerText = nomeFormatado;
        document.getElementById('hud-user-initial').innerText = usuario.nome.trim().charAt(0).toUpperCase();
    }
}

// --- 4. MOTOR DE CARREGAMENTO (AJAX) ---
const carregarExercicio = (num) => {
    const caminho = `modulo1/exercicio${num}.html`;
    
    fetch(caminho)
        .then(r => {
            if (!r.ok) throw new Error("Erro ao carregar arquivo de exercício.");
            return r.text();
        })
        .then(html => {
            const container = document.getElementById('container-exercicio');
            container.innerHTML = html;
            
            // Re-configura os eventos após carregar o HTML dinâmico
            configurarCliques();
            atualizarInterface();
        })
        .catch(err => {
            console.error(err);
            if (num > 1) resetarERetornar();
        });
};

// --- 5. LÓGICA DE GAMEPLAY ---
function configurarCliques() {
    const cards = document.querySelectorAll('.option-card');
    cards.forEach((card, index) => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.style.pointerEvents = 'none'); // Previne duplo clique

            // No padrão CyberAware, o index 1 (segunda opção) é a correta
            if (index === 1) {
                validarResposta(true, card);
            } else {
                validarResposta(false, card, cards[1]);
            }
        });
    });
}

function validarResposta(correto, elemento, elementoCorreto = null) {
    if (correto) {
        elemento.style.borderColor = "#1e8e3e";
        elemento.style.backgroundColor = "#e6f4ea";
        adicionarXp();
        setTimeout(avancarProgresso, 1500);
    } else {
        elemento.style.borderColor = "#d93025";
        elemento.style.backgroundColor = "#fdeaea";
        if(elementoCorreto) {
            elementoCorreto.style.borderColor = "#1e8e3e";
            elementoCorreto.style.backgroundColor = "#e6f4ea";
        }
        perderVida();
        setTimeout(avancarProgresso, 2500);
    }
}

// --- 6. SISTEMA DE PROGRESSÃO E XP ---
function adicionarXp() {
    xpNivelAtual += xpPorAcerto;
    if (xpNivelAtual >= xpNecessarioPorNivel) {
        nivel++;
        xpNivelAtual -= xpNecessarioPorNivel;
        exibirFeedbackNivel();
    }
    salvarDados();
    atualizarInterface();
}

function avancarProgresso() {
    if (progresso < totalExercicios) {
        progresso++;
        salvarDados();
        carregarExercicio(progresso);
    } else {
        finalizarModulo();
    }
}

function perderVida() {
    vidas--;
    salvarDados();
    atualizarInterface();
    if (vidas <= 0) exibirModalDerrota();
}

// --- 7. FINALIZAÇÃO E CONQUISTAS (A MÁGICA DO TCC) ---
function finalizarModulo() {
    clearInterval(intervaloCronometro);

    // 1. Grava a Conquista Dinâmica
    localStorage.setItem('modulo_phishing', 'concluido');

    // 2. Transfere XP da Sessão para o XP Global do Perfil
    const usuarioString = localStorage.getItem('usuarioLogado');
    if (usuarioString) {
        let usuario = JSON.parse(usuarioString);
        const xpGanho = ((nivel - 1) * xpNecessarioPorNivel) + xpNivelAtual;
        usuario.xp = (usuario.xp || 0) + xpGanho;
        localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
    }

    // 3. Feedback Visual de Sucesso
    const modal = document.createElement('div');
    modal.className = "modal-sucesso"; // Estilizar no CSS
    modal.style = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(124, 58, 237, 0.95); display:flex; justify-content:center; align-items:center; z-index:9999; color:white; flex-direction:column; font-family:Inter, sans-serif; text-align:center;";
    modal.innerHTML = `
        <i class="fas fa-trophy" style="font-size:80px; color:#ffcc00; margin-bottom:20px;"></i>
        <h1>MÓDULO CONCLUÍDO!</h1>
        <p>Você se tornou um Mestre da Percepção.</p>
        <button onclick="resetarERetornar()" style="padding:15px 30px; background:white; color:#7c3aed; border:none; border-radius:12px; cursor:pointer; font-weight:bold; margin-top:20px; font-size:16px;">VOLTAR PARA DASHBOARD</button>
    `;
    document.body.appendChild(modal);
}

function resetarERetornar() {
    // Limpa apenas o progresso do exercício, mantendo o login
    const chavesSessao = ['simulador_vidas', 'simulador_progresso', 'simulador_xp', 'simulador_nivel', 'simulador_tempo'];
    chavesSessao.forEach(k => localStorage.removeItem(k));
    window.location.href = '../index.html';
}

// --- 8. UTILITÁRIOS E INTERFACE ---
function salvarDados() {
    localStorage.setItem('simulador_vidas', vidas);
    localStorage.setItem('simulador_progresso', progresso);
    localStorage.setItem('simulador_xp', xpNivelAtual);
    localStorage.setItem('simulador_nivel', nivel);
    localStorage.setItem('simulador_tempo', tempoRestante);
}

function atualizarInterface() {
    // Corações
    const hearts = document.querySelector('.hearts');
    if (hearts) hearts.innerHTML = '<i class="fas fa-heart"></i>'.repeat(Math.max(0, vidas));

    // Nível e Arco de XP
    document.querySelector('.level-number').innerText = nivel;
    const bar = document.getElementById('xp-ring-bar');
    if (bar) {
        const percent = (xpNivelAtual / xpNecessarioPorNivel) * 100;
        const offset = svgCircunferenciaTotal - (svgCircunferenciaTotal * percent / 100);
        bar.style.strokeDashoffset = offset;
    }

    // Texto de Progresso
    document.getElementById('progresso-texto').innerText = `${progresso} / ${totalExercicios}`;

    // Barras de Progresso (Visual)
    const steps = document.querySelectorAll('.step-bar');
    steps.forEach((step, i) => step.classList.toggle('active', i < progresso));

    // Pills de Status
    document.querySelector('.pill-green').innerHTML = `<i class="fas fa-check"></i> ${xpNivelAtual} XP`;
}

function iniciarCronometro() {
    intervaloCronometro = setInterval(() => {
        tempoRestante--;
        const min = Math.floor(tempoRestante / 60);
        const seg = tempoRestante % 60;
        document.getElementById('timer-display').innerText = `${min}:${seg < 10 ? '0' : ''}${seg}`;
        if (tempoRestante <= 0) { clearInterval(intervaloCronometro); exibirModalTempoEsgotado(); }
    }, 1000);
}

function exibirFeedbackNivel() {
    const badge = document.querySelector('.level-badge');
    badge.style.transform = "scale(1.3)";
    setTimeout(() => badge.style.transform = "scale(1)", 300);
}

function exibirModalDerrota() {
    resetarERetornar();
    alert("Game Over! Suas vidas acabaram.");
}