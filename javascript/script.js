function startGame() {
    const name = document.getElementById('player-name').value;
    
    if (name.trim() === "") {
        alert("Por favor, identifique-se no sistema.");
        return;
    }

    // Salva o nome para o ranking (Persistência de dados)
    localStorage.setItem('playerName', name);

    // Troca de tela
    document.getElementById('menu-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    
    console.log("Sistema iniciado por: " + name);
}