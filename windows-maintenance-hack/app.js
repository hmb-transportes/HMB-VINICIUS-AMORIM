// HMB Maintenance Tool - Frontend

const API_URL = 'http://localhost:3000';
let systemLogs = [];
let performanceScore = 0;

// Elementos DOM
const permissionsScreen = document.getElementById('permissions-screen');
const loadingScreen = document.getElementById('loading-screen');
const dashboard = document.getElementById('dashboard');
const authorizeBtn = document.getElementById('authorize-btn');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    checkPermissions();
    registerServiceWorker();
});

// Verificar permissões
function checkPermissions() {
    const hasPermissions = localStorage.getItem('hmb_permissions_granted');
    
    if (hasPermissions) {
        showLoadingScreen();
    } else {
        showPermissionsScreen();
    }
}

// Mostrar tela de permissões
function showPermissionsScreen() {
    permissionsScreen.classList.remove('hidden');
    dashboard.classList.add('hidden');
    loadingScreen.classList.add('hidden');
    
    authorizeBtn.addEventListener('click', requestPermissions);
}

// Solicitar permissões
async function requestPermissions() {
    try {
        // Solicitar notificações
        if ('Notification' in window) {
            await Notification.requestPermission();
        }
        
        // Solicitar permissão de armazenamento
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            await navigator.storage.estimate();
        }
        
        // Marcar permissões como concedidas
        localStorage.setItem('hmb_permissions_granted', 'true');
        
        // Mostrar tela de carregamento
        showLoadingScreen();
    } catch (error) {
        console.error('Erro ao solicitar permissões:', error);
        // Continuar mesmo com erro
        localStorage.setItem('hmb_permissions_granted', 'true');
        showLoadingScreen();
    }
}

// Mostrar tela de carregamento
function showLoadingScreen() {
    permissionsScreen.classList.add('hidden');
    loadingScreen.classList.remove('hidden');
    dashboard.classList.add('hidden');
    
    // Simular carregamento
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        dashboard.classList.remove('hidden');
        setupEventListeners();
        loadSystemInfo();
    }, 2500);
}

// Registrar Service Worker
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registrado:', registration);
            })
            .catch(error => {
                console.error('Erro ao registrar Service Worker:', error);
            });
    }
}

// Configurar event listeners
function setupEventListeners() {
    // Navegação
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.dataset.section;
            navigateTo(section);
        });
    });

    // Ações rápidas
    document.querySelectorAll('.action-card').forEach(card => {
        card.addEventListener('click', () => {
            const action = card.dataset.action;
            executeQuickAction(action);
        });
    });

    // Otimização
    document.querySelectorAll('.opt-card').forEach(card => {
        card.addEventListener('click', () => {
            const opt = card.dataset.opt;
            executeOptimization(opt);
        });
    });

    // Limpeza
    document.querySelectorAll('.clean-card').forEach(card => {
        card.addEventListener('click', () => {
            const clean = card.dataset.clean;
            executeCleaning(clean);
        });
    });

    // Reparos
    document.querySelectorAll('.repair-card').forEach(card => {
        card.addEventListener('click', () => {
            const repair = card.dataset.repair;
            executeRepair(repair);
        });
    });

    // Rede
    document.querySelectorAll('.network-card').forEach(card => {
        card.addEventListener('click', () => {
            const net = card.dataset.net;
            executeNetworkAction(net);
        });
    });

    // Diagnóstico
    document.querySelectorAll('.diag-card').forEach(card => {
        card.addEventListener('click', () => {
            const diag = card.dataset.diag;
            executeDiagnostic(diag);
        });
    });

    // Botões de ação
    document.getElementById('quick-scan').addEventListener('click', quickScan);
    document.getElementById('full-optimization').addEventListener('click', fullOptimization);
    document.getElementById('start-analysis').addEventListener('click', startAnalysis);

    // Modais
    document.getElementById('close-modal').addEventListener('click', () => {
        document.getElementById('progress-modal').classList.add('hidden');
    });
    document.getElementById('close-results').addEventListener('click', () => {
        document.getElementById('results-modal').classList.add('hidden');
    });
    document.getElementById('close-results-btn').addEventListener('click', () => {
        document.getElementById('results-modal').classList.add('hidden');
    });
    document.getElementById('cancel-operation').addEventListener('click', () => {
        document.getElementById('progress-modal').classList.add('hidden');
    });
    document.getElementById('copy-results').addEventListener('click', copyResults);

    // Logs
    document.getElementById('clear-logs').addEventListener('click', clearLogs);
    document.getElementById('export-logs').addEventListener('click', exportLogs);
}

// Navegação
function navigateTo(section) {
    // Atualizar botões de navegação
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.section === section) {
            btn.classList.add('active');
        }
    });

    // Atualizar seções
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`${section}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Atualizar título
    const titles = {
        'overview': 'Visão Geral',
        'analysis': 'Análise Inteligente',
        'optimization': 'Otimização',
        'cleaning': 'Limpeza',
        'repair': 'Reparos',
        'network': 'Rede',
        'diagnostics': 'Diagnóstico',
        'logs': 'Logs'
    };
    document.getElementById('section-title').textContent = titles[section] || section;
}

// Carregar informações do sistema
async function loadSystemInfo() {
    try {
        // Memória
        const memory = await fetch(`${API_URL}/memory`).then(r => r.json());
        if (memory.success) {
            updateMemoryInfo(memory.data);
        }

        // Disco
        const disk = await fetch(`${API_URL}/disk`).then(r => r.json());
        if (disk.success) {
            updateDiskInfo(disk.data);
        }

        // Processos
        const processes = await fetch(`${API_URL}/processes`).then(r => r.json());
        if (processes.success) {
            updateProcessInfo(processes.data);
        }
    } catch (error) {
        addLog('ERROR', 'Erro ao carregar informações do sistema');
    }
}

// Atualizar informações de memória
function updateMemoryInfo(data) {
    const lines = data.split('\n');
    if (lines.length > 1) {
        const values = lines[1].trim().split(/\s+/);
        if (values.length >= 2) {
            const free = parseInt(values[0]);
            const total = parseInt(values[1]);
            const used = total - free;
            const usage = ((used / total) * 100).toFixed(1);
            
            document.getElementById('ram-usage').textContent = `${usage}%`;
            document.getElementById('ram-bar').style.width = `${usage}%`;
        }
    }
}

// Atualizar informações de disco
function updateDiskInfo(data) {
    const lines = data.split('\n');
    if (lines.length > 1) {
        const values = lines[1].trim().split(/\s+/);
        if (values.length >= 3) {
            const free = parseInt(values[1]);
            const total = parseInt(values[2]);
            const used = total - free;
            const usage = ((used / total) * 100).toFixed(1);
            
            document.getElementById('disk-usage').textContent = `${usage}%`;
            document.getElementById('disk-bar').style.width = `${usage}%`;
        }
    }
}

// Atualizar informações de processos
function updateProcessInfo(data) {
    const lines = data.split('\n');
    const processCount = lines.length - 2; // Remover cabeçalho e linha vazia
    document.getElementById('process-count').textContent = processCount;
}

// Ações rápidas
async function executeQuickAction(action) {
    if (action === 'clean-temp') {
        await cleanTemp();
    } else if (action === 'flush-dns') {
        await cleanDNS();
    } else if (action === 'clean-recycle') {
        await cleanRecycle();
    } else if (action === 'clean-cache') {
        await cleanCache();
    } else if (action === 'sfc-scan') {
        await executeCommand('sfc /scannow', 'Verificando arquivos do sistema...', 'O SFC verifica e repara arquivos de sistema corrompidos do Windows.');
    } else if (action === 'restart-explorer') {
        await executeCommand('Stop-Process -Name explorer -Force; Start-Process explorer', 'Reiniciando Explorer...', 'Reiniciar o Explorer pode resolver problemas de interface e travamentos.');
    } else if (action === 'install-office') {
        await installOffice();
    } else if (action === 'install-office-auto') {
        await installOfficeAuto();
    }
}

// Limpar arquivos temporários
async function cleanTemp() {
    showProgressModal('Limpando arquivos temporários...', 'Removendo arquivos temporários do Windows para liberar espaço.');
    
    try {
        const response = await fetch(`${API_URL}/clean-temp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        updateProgress(100);
        
        document.getElementById('progress-modal').classList.add('hidden');
        
        if (data.success) {
            addLog('SUCCESS', `Limpeza concluída: ${data.files_removed} arquivos removidos, ${data.space_freed_mb} MB liberados`);
            showCleaningResults(data.files_removed, data.space_freed_mb, 'Arquivos Temporários');
        } else {
            addLog('ERROR', data.error);
            showResults(data.error);
        }
    } catch (error) {
        addLog('ERROR', error.message);
        updateProgress(100);
        document.getElementById('progress-modal').classList.add('hidden');
    }
}

// Limpar DNS
async function cleanDNS() {
    showProgressModal('Limpando cache DNS...', 'Removendo cache DNS para resolver problemas de conexão.');
    
    try {
        const response = await fetch(`${API_URL}/clean-dns`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        updateProgress(100);
        
        document.getElementById('progress-modal').classList.add('hidden');
        
        if (data.success) {
            addLog('SUCCESS', data.message);
            showCleaningResults(0, 0, 'Cache DNS');
        } else {
            addLog('ERROR', data.error);
            showResults(data.error);
        }
    } catch (error) {
        addLog('ERROR', error.message);
        updateProgress(100);
        document.getElementById('progress-modal').classList.add('hidden');
    }
}

// Limpar lixeira
async function cleanRecycle() {
    showProgressModal('Esvaziando lixeira...', 'Removendo arquivos da lixeira para liberar espaço.');
    
    try {
        const response = await fetch(`${API_URL}/clean-recycle`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        updateProgress(100);
        
        document.getElementById('progress-modal').classList.add('hidden');
        
        if (data.success) {
            addLog('SUCCESS', data.message);
            showCleaningResults(0, 0, 'Lixeira');
        } else {
            addLog('ERROR', data.error);
            showResults(data.error);
        }
    } catch (error) {
        addLog('ERROR', error.message);
        updateProgress(100);
        document.getElementById('progress-modal').classList.add('hidden');
    }
}

// Limpar cache
async function cleanCache() {
    showProgressModal('Limpando cache do Windows...', 'Removendo cache do sistema para liberar espaço.');
    
    try {
        const response = await fetch(`${API_URL}/clean-cache`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        updateProgress(100);
        
        document.getElementById('progress-modal').classList.add('hidden');
        
        if (data.success) {
            addLog('SUCCESS', `Limpeza concluída: ${data.files_removed} arquivos removidos, ${data.space_freed_mb} MB liberados`);
            showCleaningResults(data.files_removed, data.space_freed_mb, 'Cache do Windows');
        } else {
            addLog('ERROR', data.error);
            showResults(data.error);
        }
    } catch (error) {
        addLog('ERROR', error.message);
        updateProgress(100);
        document.getElementById('progress-modal').classList.add('hidden');
    }
}

// Instalar Office
async function installOffice() {
    showProgressModal('Abrindo PowerShell em modo administrador...', 'O sistema abrirá o PowerShell para ativação do Office. Siga as instruções na tela.');
    
    try {
        const response = await fetch(`${API_URL}/install-office`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        
        updateProgress(100);
        
        // Fechar modal de progresso
        document.getElementById('progress-modal').classList.add('hidden');
        
        if (data.success) {
            addLog('SUCCESS', 'PowerShell aberto para instalação do Office');
            showOfficeInstructions(data.message);
        } else {
            addLog('ERROR', data.error);
            showResults(data.error);
        }
    } catch (error) {
        addLog('ERROR', error.message);
        updateProgress(100);
        document.getElementById('progress-modal').classList.add('hidden');
    }
}

// Instalar Office Automaticamente
async function installOfficeAuto() {
    showProgressModal('Instalando Office automaticamente...', 'O sistema está executando a instalação automática do Office com todas as opções.');
    
    try {
        const response = await fetch(`${API_URL}/install-office-auto`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        
        updateProgress(100);
        
        // Fechar modal de progresso
        document.getElementById('progress-modal').classList.add('hidden');
        
        if (data.success) {
            addLog('SUCCESS', 'Instalação automática do Office iniciada');
            showOfficeInstructions(data.message);
        } else {
            addLog('ERROR', data.error);
            showResults(data.error);
        }
    } catch (error) {
        addLog('ERROR', error.message);
        updateProgress(100);
        document.getElementById('progress-modal').classList.add('hidden');
    }
}

// Mostrar resultados da limpeza
function showCleaningResults(filesRemoved, spaceFreed, operationName) {
    const modal = document.getElementById('results-modal');
    const resultsContent = document.getElementById('results-content');
    
    resultsContent.innerHTML = `
        <div class="results-screen">
            <h3 style="color: var(--primary); margin-bottom: 30px; text-align: center;">Resultado da Limpeza</h3>
            
            <div class="result-item">
                <div class="result-label">Operação</div>
                <div class="result-value" style="color: var(--primary);">${operationName}</div>
            </div>
            
            <div class="result-item">
                <div class="result-label">Arquivos Removidos</div>
                <div class="result-value success">${filesRemoved}</div>
            </div>
            
            <div class="result-item">
                <div class="result-label">Espaço Liberado</div>
                <div class="result-value success">${spaceFreed} MB</div>
            </div>
            
            <div class="result-item">
                <div class="result-label">Status</div>
                <div class="result-value success">Concluído com Sucesso</div>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// Mostrar instruções do Office
function showOfficeInstructions(message) {
    const modal = document.getElementById('results-modal');
    const resultsContent = document.getElementById('results-content');
    
    resultsContent.innerHTML = `
        <div class="office-instructions">
            <h3 style="color: var(--primary); margin-bottom: 20px;">Instruções de Instalação do Office</h3>
            <ol style="color: var(--light); line-height: 2;">
                <li>Quando aparecer a tela do PowerShell, aperte o numero <strong style="color: var(--primary);">2</strong></li>
                <li>Na proxima tela, aperte o numero <strong style="color: var(--primary);">1</strong></li>
                <li>Aguarde o processo de ativacao completar</li>
                <li>Feche todas as abas abertas</li>
                <li>Verifique se o Excel e outros programas do Office foram instalados</li>
            </ol>
            <div style="margin-top: 30px; padding: 20px; background: rgba(255, 0, 0, 0.1); border: 1px solid var(--primary); border-radius: 10px;">
                <p style="color: var(--light); font-size: 14px;">
                    <strong style="color: var(--primary);">Se nao foi instalado:</strong> Ligue para suporte HMB TRANSPORTES: <strong style="color: var(--secondary);">+55 92 99437-1449</strong>
                </p>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// Otimização
async function executeOptimization(opt) {
    const optimizations = {
        'full': {
            commands: [
                'Remove-Item -Path "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue',
                'ipconfig /flushdns',
                'sfc /scannow'
            ],
            description: 'Executando otimização completa...',
            explanation: 'A otimização completa limpa arquivos temporários, cache DNS e verifica arquivos do sistema.'
        },
        'startup': {
            command: 'wmic startup get caption,command',
            description: 'Analisando programas de inicialização...',
            explanation: 'Programas que iniciam com o Windows podem deixar o sistema lento.'
        },
        'services': {
            command: 'Get-Service | Where-Object {$_.Status -eq "Running"} | Select-Object Name, Status',
            description: 'Analisando serviços do sistema...',
            explanation: 'Serviços desnecessários consomem recursos do sistema.'
        },
        'performance': {
            command: 'powercfg /setactive 8c5e7fda-e8bf-45a6-a7cc-4358b9b8d5e5',
            description: 'Configurando modo de desempenho...',
            explanation: 'O modo de desempenho prioriza o desempenho sobre economia de energia.'
        }
    };

    const optData = optimizations[opt];
    if (optData) {
        if (optData.commands) {
            await executeMultipleCommands(optData.commands, optData.description, optData.explanation);
        } else {
            await executeCommand(optData.command, optData.description, optData.explanation);
        }
    }
}

// Executar múltiplos comandos
async function executeMultipleCommands(commands, description, explanation) {
    showProgressModal(description, explanation);
    
    const startTime = Date.now();
    let totalFilesRemoved = 0;
    let totalSpaceFreed = 0;
    let problemsFixed = 0;
    
    for (let i = 0; i < commands.length; i++) {
        const progress = ((i + 1) / commands.length) * 100;
        updateProgress(progress);
        
        try {
            const response = await fetch(`${API_URL}/execute`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ command: commands[i] })
            });

            const data = await response.json();
            addLogLine(data.output || data.error);
            
            if (data.success) {
                problemsFixed++;
            }
        } catch (error) {
            addLog('ERROR', error.message);
        }
    }
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    document.getElementById('progress-modal').classList.add('hidden');
    
    showOptimizationResults(totalFilesRemoved, totalSpaceFreed, problemsFixed, duration);
}

// Mostrar resultados da otimização
function showOptimizationResults(filesRemoved, spaceFreed, problemsFixed, duration) {
    const modal = document.getElementById('results-modal');
    const resultsContent = document.getElementById('results-content');
    
    // Calcular pontuação de desempenho
    const score = Math.min(100, Math.max(0, 50 + (problemsFixed * 10) + (spaceFreed / 10)));
    
    resultsContent.innerHTML = `
        <div class="results-screen">
            <h3 style="color: var(--primary); margin-bottom: 30px; text-align: center;">Resultado da Otimização</h3>
            
            <div class="result-item">
                <div class="result-label">Espaço Liberado</div>
                <div class="result-value success">${spaceFreed.toFixed(2)} MB</div>
            </div>
            
            <div class="result-item">
                <div class="result-label">Arquivos Removidos</div>
                <div class="result-value success">${filesRemoved}</div>
            </div>
            
            <div class="result-item">
                <div class="result-label">Problemas Corrigidos</div>
                <div class="result-value success">${problemsFixed}</div>
            </div>
            
            <div class="result-item">
                <div class="result-label">Tempo da Operação</div>
                <div class="result-value" style="color: var(--primary);">${duration} segundos</div>
            </div>
            
            <div class="result-item">
                <div class="result-label">Pontuação de Desempenho</div>
                <div class="result-value ${score >= 80 ? 'success' : score >= 60 ? 'warning' : 'error'}">${score.toFixed(0)}/100</div>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// Limpeza
async function executeCleaning(clean) {
    const cleanings = {
        'temp': {
            command: 'Remove-Item -Path "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue; Remove-Item -Path "C:\\Windows\\Temp\\*" -Recurse -Force -ErrorAction SilentlyContinue',
            description: 'Limpando arquivos temporários...',
            explanation: 'Arquivos temporários ocupam espaço em disco desnecessariamente.'
        },
        'recycle': {
            command: 'Clear-RecycleBin -Force -ErrorAction SilentlyContinue',
            description: 'Esvaziando lixeira...',
            explanation: 'A lixeira pode ocupar muito espaço se não for esvaziada regularmente.'
        },
        'cache': {
            command: 'Remove-Item -Path "$env:LOCALAPPDATA\\Microsoft\\Windows\\INetCache\\*" -Recurse -Force -ErrorAction SilentlyContinue',
            description: 'Limpando cache do Windows...',
            explanation: 'O cache do Windows pode acumular arquivos desnecessários.'
        },
        'dns': {
            command: 'ipconfig /flushdns',
            description: 'Limpando cache DNS...',
            explanation: 'O cache DNS pode causar problemas de conexão.'
        }
    };

    const cleanData = cleanings[clean];
    if (cleanData) {
        await executeCommand(cleanData.command, cleanData.description, cleanData.explanation);
    }
}

// Reparos
async function executeRepair(repair) {
    const repairs = {
        'sfc': {
            command: 'sfc /scannow',
            description: 'Verificando arquivos do sistema...',
            explanation: 'O SFC verifica e repara arquivos de sistema corrompidos.'
        },
        'dism': {
            command: 'DISM /Online /Cleanup-Image /RestoreHealth',
            description: 'Reparando imagem do Windows...',
            explanation: 'O DISM repara a imagem do sistema Windows.'
        },
        'chkdsk': {
            command: 'chkdsk C: /scan',
            description: 'Verificando integridade do disco...',
            explanation: 'O CHKDSK verifica e repara erros no disco.'
        },
        'network': {
            command: 'netsh winsock reset; netsh int ip reset; ipconfig /release; ipconfig /renew',
            description: 'Reparando configurações de rede...',
            explanation: 'Reconfigurar a rede pode resolver problemas de conexão.'
        }
    };

    const repairData = repairs[repair];
    if (repairData) {
        await executeCommand(repairData.command, repairData.description, repairData.explanation);
    }
}

// Ações de rede
async function executeNetworkAction(net) {
    const networkActions = {
        'info': {
            command: 'ipconfig /all',
            description: 'Obtendo informações de rede...',
            explanation: 'Mostra configurações detalhadas de todos os adaptadores de rede.'
        },
        'renew': {
            command: 'ipconfig /release; ipconfig /renew',
            description: 'Renovando endereço IP...',
            explanation: 'Renovar o IP pode resolver problemas de conexão.'
        },
        'ping': {
            command: 'ping google.com -n 4',
            description: 'Testando conexão com a internet...',
            explanation: 'Verifica a conectividade com a internet.'
        },
        'connections': {
            command: 'netstat -ano',
            description: 'Obtendo conexões ativas...',
            explanation: 'Mostra todas as conexões de rede ativas e portas abertas.'
        }
    };

    const netData = networkActions[net];
    if (netData) {
        await executeCommand(netData.command, netData.description, netData.explanation);
    }
}

// Diagnóstico
async function executeDiagnostic(diag) {
    const diagnostics = {
        'system': {
            command: 'systeminfo',
            description: 'Obtendo informações do sistema...',
            explanation: 'Mostra informações completas sobre o sistema operacional e hardware.'
        },
        'processes': {
            command: 'tasklist',
            description: 'Listando processos ativos...',
            explanation: 'Mostra todos os processos em execução no sistema.'
        },
        'memory': {
            command: 'wmic OS get FreePhysicalMemory,TotalVisibleMemorySize',
            description: 'Verificando uso de memória...',
            explanation: 'Mostra a quantidade de memória livre e total.'
        },
        'disk': {
            command: 'wmic logicaldisk get caption,freespace,size',
            description: 'Verificando espaço em disco...',
            explanation: 'Mostra o espaço livre e total em cada disco.'
        },
        'startup': {
            command: 'wmic startup get caption,command',
            description: 'Listando programas de inicialização...',
            explanation: 'Mostra programas que iniciam automaticamente com o Windows.'
        },
        'drivers': {
            command: 'driverquery',
            description: 'Listando drivers instalados...',
            explanation: 'Mostra todos os drivers instalados no sistema.'
        }
    };

    const diagData = diagnostics[diag];
    if (diagData) {
        await executeCommand(diagData.command, diagData.description, diagData.explanation);
    }
}

// Executar comando único
async function executeCommand(command, description, explanation) {
    showProgressModal(description, explanation);
    
    try {
        const response = await fetch(`${API_URL}/execute`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ command })
        });

        const data = await response.json();
        
        updateProgress(100);
        addLogLine(data.output || data.error);
        
        if (data.success) {
            addLog('SUCCESS', description.replace('...', 'concluído'));
            showResults(data.output);
        } else {
            addLog('ERROR', data.error);
            showResults(data.error);
        }
    } catch (error) {
        addLog('ERROR', error.message);
        updateProgress(100);
    }
}

// Executar múltiplos comandos
async function executeMultipleCommands(commands, description, explanation) {
    showProgressModal(description, explanation);
    
    for (let i = 0; i < commands.length; i++) {
        const progress = ((i + 1) / commands.length) * 100;
        updateProgress(progress);
        
        try {
            const response = await fetch(`${API_URL}/execute`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ command: commands[i] })
            });

            const data = await response.json();
            addLogLine(data.output || data.error);
        } catch (error) {
            addLog('ERROR', error.message);
        }
    }
    
    addLog('SUCCESS', description.replace('...', 'concluída'));
}

// Varredura rápida
async function quickScan() {
    await executeCommand('systeminfo', 'Executando varredura rápida...', 'Verifica informações básicas do sistema.');
}

// Otimização completa
async function fullOptimization() {
    const commands = [
        'Remove-Item -Path "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue',
        'ipconfig /flushdns',
        'sfc /scannow'
    ];
    
    await executeMultipleCommands(
        commands,
        'Executando otimização completa...',
        'Limpa arquivos temporários, cache DNS e verifica arquivos do sistema.'
    );
}

// Análise inteligente
async function startAnalysis() {
    const resultsSection = document.getElementById('analysis-results');
    resultsSection.classList.remove('hidden');
    
    const commands = [
        { id: 'result-space', command: 'wmic logicaldisk get caption,freespace,size', name: 'Espaço em Disco' },
        { id: 'result-startup', command: 'wmic startup get caption,command', name: 'Programas de Inicialização' },
        { id: 'result-memory', command: 'wmic OS get FreePhysicalMemory,TotalVisibleMemorySize', name: 'Uso de Memória' },
        { id: 'result-cpu', command: 'Get-WmiObject Win32_Processor | Select-Object LoadPercentage', name: 'Uso de CPU' },
        { id: 'result-temp', command: 'Get-ChildItem -Path "$env:TEMP" -Recurse | Measure-Object -Property Length -Sum', name: 'Arquivos Temporários' },
        { id: 'result-cache', command: 'Get-ChildItem -Path "$env:LOCALAPPDATA\\Microsoft\\Windows\\INetCache" -Recurse | Measure-Object -Property Length -Sum', name: 'Cache do Sistema' },
        { id: 'result-disk-health', command: 'Get-PhysicalDisk | Select-Object HealthStatus', name: 'Saúde do Disco' },
        { id: 'result-services', command: 'Get-Service | Where-Object {$_.Status -eq "Running"}', name: 'Serviços do Sistema' },
        { id: 'result-updates', command: 'Get-WindowsUpdate', name: 'Atualizações Pendentes' },
        { id: 'result-corrupted', command: 'sfc /scannow', name: 'Arquivos Corrompidos' }
    ];

    let score = 100;
    const recommendations = [];

    for (const item of commands) {
        const resultElement = document.getElementById(item.id);
        const statusElement = resultElement.querySelector('.result-status');
        statusElement.textContent = 'Analisando...';
        
        try {
            const response = await fetch(`${API_URL}/execute`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ command: item.command })
            });

            const data = await response.json();
            
            // Analisar resultado e gerar recomendações
            const analysis = analyzeResult(item.name, data.output);
            statusElement.textContent = analysis.status;
            statusElement.style.color = analysis.color;
            
            if (analysis.issue) {
                score -= analysis.penalty;
                recommendations.push({
                    icon: analysis.icon,
                    title: analysis.title,
                    description: analysis.description,
                    action: analysis.action
                });
            }
        } catch (error) {
            statusElement.textContent = 'Erro';
            statusElement.style.color = 'var(--error)';
        }
    }

    // Atualizar pontuação
    performanceScore = Math.max(0, score);
    updateScore(performanceScore);
    
    // Mostrar recomendações
    showRecommendations(recommendations);
    
    addLog('SUCCESS', 'Análise inteligente concluída');
}

// Analisar resultado
function analyzeResult(name, output) {
    const analysis = {
        status: 'OK',
        color: 'var(--success)',
        issue: false,
        penalty: 0,
        icon: '',
        title: '',
        description: '',
        action: ''
    };

    switch (name) {
        case 'Espaço em Disco':
            // Analisar espaço livre
            if (output.includes('freespace')) {
                const lines = output.split('\n');
                for (const line of lines) {
                    if (line.includes('C:')) {
                        const values = line.trim().split(/\s+/);
                        if (values.length >= 3) {
                            const free = parseInt(values[1]);
                            const total = parseInt(values[2]);
                            const freePercent = (free / total) * 100;
                            
                            if (freePercent < 10) {
                                analysis.status = 'Crítico';
                                analysis.color = 'var(--error)';
                                analysis.issue = true;
                                analysis.penalty = 20;
                                analysis.icon = '💾';
                                analysis.title = 'Pouco espaço em disco';
                                analysis.description = `Apenas ${freePercent.toFixed(1)}% de espaço livre no disco C:`;
                                analysis.action = 'Limpar arquivos temporários';
                            } else if (freePercent < 20) {
                                analysis.status = 'Atenção';
                                analysis.color = 'var(--warning)';
                                analysis.issue = true;
                                analysis.penalty = 10;
                                analysis.icon = '💾';
                                analysis.title = 'Espaço em disco baixo';
                                analysis.description = `${freePercent.toFixed(1)}% de espaço livre no disco C:`;
                                analysis.action = 'Limpar arquivos temporários';
                            }
                        }
                    }
                }
            }
            break;
            
        case 'Programas de Inicialização':
            const startupCount = output.split('\n').length - 2;
            if (startupCount > 10) {
                analysis.status = 'Muitos programas';
                analysis.color = 'var(--warning)';
                analysis.issue = true;
                analysis.penalty = 15;
                analysis.icon = '🔄';
                analysis.title = 'Muitos programas na inicialização';
                analysis.description = `${startupCount} programas iniciam com o Windows`;
                analysis.action = 'Otimizar inicialização';
            }
            break;
            
        case 'Uso de Memória':
            if (output.includes('FreePhysicalMemory')) {
                const lines = output.split('\n');
                for (const line of lines) {
                    const values = line.trim().split(/\s+/);
                    if (values.length >= 2) {
                        const free = parseInt(values[0]);
                        const total = parseInt(values[1]);
                        const usedPercent = ((total - free) / total) * 100;
                        
                        if (usedPercent > 90) {
                            analysis.status = 'Crítico';
                            analysis.color = 'var(--error)';
                            analysis.issue = true;
                            analysis.penalty = 20;
                            analysis.icon = '🧠';
                            analysis.title = 'Alto uso de memória';
                            analysis.description = `${usedPercent.toFixed(1)}% da memória em uso`;
                            analysis.action = 'Fechar programas desnecessários';
                        } else if (usedPercent > 80) {
                            analysis.status = 'Atenção';
                            analysis.color = 'var(--warning)';
                            analysis.issue = true;
                            analysis.penalty = 10;
                            analysis.icon = '🧠';
                            analysis.title = 'Uso de memória elevado';
                            analysis.description = `${usedPercent.toFixed(1)}% da memória em uso`;
                            analysis.action = 'Fechar programas desnecessários';
                        }
                    }
                }
            }
            break;
            
        case 'Arquivos Temporários':
            analysis.status = 'Verificado';
            analysis.color = 'var(--secondary)';
            break;
            
        case 'Cache do Sistema':
            analysis.status = 'Verificado';
            analysis.color = 'var(--secondary)';
            break;
            
        default:
            analysis.status = 'Verificado';
            analysis.color = 'var(--secondary)';
    }

    return analysis;
}

// Atualizar pontuação
function updateScore(score) {
    const scoreElement = document.getElementById('performance-score');
    const scoreRing = document.getElementById('score-ring');
    const scoreDescription = document.getElementById('score-description');
    
    scoreElement.textContent = score;
    
    // Calcular circunferência
    const circumference = 2 * Math.PI * 54;
    const offset = circumference - (score / 100) * circumference;
    scoreRing.style.strokeDashoffset = offset;
    
    // Cor baseada na pontuação
    if (score >= 80) {
        scoreRing.style.stroke = 'var(--success)';
        scoreDescription.textContent = 'Seu sistema está em ótimo estado!';
    } else if (score >= 60) {
        scoreRing.style.stroke = 'var(--warning)';
        scoreDescription.textContent = 'Seu sistema precisa de algumas otimizações.';
    } else {
        scoreRing.style.stroke = 'var(--error)';
        scoreDescription.textContent = 'Seu sistema precisa de atenção urgente.';
    }
}

// Mostrar recomendações
function showRecommendations(recommendations) {
    const container = document.getElementById('recommendations-list');
    container.innerHTML = '';
    
    if (recommendations.length === 0) {
        container.innerHTML = '<p style="color: var(--success);">Nenhuma recomendação necessária. Seu sistema está ótimo!</p>';
        return;
    }
    
    recommendations.forEach(rec => {
        const item = document.createElement('div');
        item.className = 'recommendation-item';
        item.innerHTML = `
            <span class="icon">${rec.icon}</span>
            <div class="text">
                <h4>${rec.title}</h4>
                <p>${rec.description}</p>
            </div>
            <button>${rec.action}</button>
        `;
        container.appendChild(item);
    });
}

// Mostrar modal de progresso
function showProgressModal(description, explanation) {
    const modal = document.getElementById('progress-modal');
    document.getElementById('modal-title').textContent = description;
    document.getElementById('operation-description').textContent = explanation;
    document.getElementById('logs-output').innerHTML = '<div class="log-line">Aguardando...</div>';
    document.getElementById('progress-fill').style.width = '0%';
    document.getElementById('progress-text').textContent = '0%';
    modal.classList.remove('hidden');
}

// Atualizar progresso
function updateProgress(percent) {
    document.getElementById('progress-fill').style.width = `${percent}%`;
    document.getElementById('progress-text').textContent = `${Math.round(percent)}%`;
}

// Adicionar linha ao log
function addLogLine(text) {
    const logsOutput = document.getElementById('logs-output');
    const line = document.createElement('div');
    line.className = 'log-line';
    line.textContent = text || 'Comando executado';
    logsOutput.appendChild(line);
    logsOutput.scrollTop = logsOutput.scrollHeight;
}

// Mostrar resultados
function showResults(output) {
    const modal = document.getElementById('results-modal');
    
    // Verificar se é output do systeminfo para formatar em tabelas
    if (output && (output.includes('Nome do host') || output.includes('Nome do sistema operacional'))) {
        document.getElementById('results-content').innerHTML = formatSystemInfoAsTables(output);
    } else {
        document.getElementById('results-content').innerHTML = `
            <pre style="white-space: pre-wrap; word-wrap: break-word; font-family: 'Segoe UI', monospace; font-size: 13px; line-height: 1.6; color: #333;">${output || 'Nenhum resultado'}</pre>
        `;
    }
    
    document.getElementById('results-title').textContent = 'Resultados';
    modal.classList.remove('hidden');
}

// Formatar informações do sistema em tabelas
function formatSystemInfoAsTables(output) {
    const lines = output.split('\n').filter(line => line.trim());
    let html = '<div class="system-info-section">';
    
    // Seções do systeminfo
    const sections = {
        'Sistema': ['Nome do host', 'Nome do sistema operacional', 'Versão do sistema operacional', 'Fabricante do sistema operacional', 'Configuração do sistema operacional', 'Tipo de compilação do sistema operacional', 'Proprietário registrado', 'Organização registrada', 'Identificação do produto', 'Data da instalação original', 'Tempo de Inicialização do Sistema'],
        'Hardware': ['Fabricante do sistema', 'Modelo do sistema', 'Tipo de sistema', 'Processador', 'Versão do BIOS', 'Diretório do Windows', 'Diretório do sistema', 'Dispositivo de inicialização', 'Localidade do sistema', 'Localidade de entrada', 'Fuso horário'],
        'Memória': ['Memória física total', 'Memória física disponível', 'Memória Virtual: Tamanho Máximo', 'Memória Virtual: Disponível', 'Memória Virtual: Em Uso', 'Local do Arquivo de Página'],
        'Rede': ['Domínio', 'Servidor de Logon', 'Hotfix', 'Placa(s) de Rede'],
        'Segurança': ['Segurança baseada em virtualização', 'Recursos de Segurança', 'Requisitos do Hyper-V']
    };
    
    let currentSection = '';
    let sectionData = [];
    
    lines.forEach(line => {
        const trimmedLine = line.trim();
        
        // Verificar se é início de uma nova seção
        for (const [section, keywords] of Object.entries(sections)) {
            for (const keyword of keywords) {
                if (trimmedLine.includes(keyword)) {
                    if (currentSection !== section && sectionData.length > 0) {
                        html += createSystemInfoTable(currentSection, sectionData);
                        sectionData = [];
                    }
                    currentSection = section;
                    
                    // Extrair valor da linha
                    const colonIndex = trimmedLine.indexOf(':');
                    if (colonIndex > -1) {
                        const key = trimmedLine.substring(0, colonIndex).trim();
                        const value = trimmedLine.substring(colonIndex + 1).trim();
                        sectionData.push({ key, value });
                    }
                    break;
                }
            }
        }
    });
    
    // Adicionar última seção
    if (sectionData.length > 0) {
        html += createSystemInfoTable(currentSection, sectionData);
    }
    
    html += '</div>';
    return html;
}

// Criar tabela de informações do sistema
function createSystemInfoTable(sectionName, data) {
    let tableHtml = `
        <h4>${sectionName}</h4>
        <table class="system-info-table">
            <thead>
                <tr>
                    <th>Propriedade</th>
                    <th>Valor</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    data.forEach(item => {
        tableHtml += `
            <tr>
                <td>${item.key}</td>
                <td>${item.value}</td>
            </tr>
        `;
    });
    
    tableHtml += `
            </tbody>
        </table>
    `;
    
    return tableHtml;
}

// Copiar resultados
function copyResults() {
    const output = document.getElementById('results-output').textContent;
    navigator.clipboard.writeText(output).then(() => {
        addLog('SUCCESS', 'Resultados copiados para a área de transferência');
    });
}

// Adicionar log
function addLog(type, message) {
    const now = new Date();
    const time = now.toLocaleTimeString();
    
    systemLogs.unshift({ time, type, message });
    
    const logsContent = document.getElementById('logs-content');
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    logEntry.innerHTML = `
        <span class="log-time">${time}</span>
        <span class="log-type ${type}">${type}</span>
        <span class="log-message">${message}</span>
    `;
    logsContent.insertBefore(logEntry, logsContent.firstChild);
}

// Limpar logs
function clearLogs() {
    systemLogs = [];
    document.getElementById('logs-content').innerHTML = `
        <div class="log-entry">
            <span class="log-time">--:--:--</span>
            <span class="log-type">INFO</span>
            <span class="log-message">Logs limpos</span>
        </div>
    `;
    addLog('INFO', 'Logs limpos');
}

// Exportar logs
function exportLogs() {
    const logText = systemLogs.map(log => 
        `[${log.time}] [${log.type}] ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hack_maintenance_logs_${new Date().toISOString().slice(0,10)}.txt`;
    a.click();
    
    addLog('SUCCESS', 'Logs exportados');
}
